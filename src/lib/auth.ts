import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { cookies } from "next/headers";
import type { NextResponse } from "next/server";
import { siteConfig } from "@/data/portfolio";

export const SESSION_COOKIE_NAME = "ye_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

export type UserRole = "admin" | "visitor";

export interface AuthSessionUser {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
}

interface SessionPayload {
  sub: string;
  name: string;
  email: string;
  role: UserRole;
  iat: number;
  exp: number;
}

export function getAdminEmail(): string {
  return (
    process.env.ADMIN_EMAIL?.trim().toLowerCase() ||
    siteConfig.contact.email.trim().toLowerCase()
  );
}

export function isAdminEmail(email: string): boolean {
  return email.trim().toLowerCase() === getAdminEmail();
}

export function isAdminSession(
  user: AuthSessionUser | null | undefined
): user is AuthSessionUser & { role: "admin" } {
  return Boolean(user && user.role === "admin" && isAdminEmail(user.email));
}

function getAuthSecret(): string {
  const envSecret = process.env.AUTH_SECRET?.trim();
  if (envSecret && envSecret.length >= 16) {
    return envSecret;
  }

  if (process.env.VERCEL === "1") {
    throw new Error(
      "AUTH_SECRET environment variable is required in production."
    );
  }

  const dataDir = path.join(process.cwd(), "data");
  const secretFile = path.join(dataDir, ".auth-secret");
  fs.mkdirSync(dataDir, { recursive: true });

  try {
    const existing = fs.readFileSync(secretFile, "utf8").trim();
    if (existing.length >= 32) {
      return existing;
    }
  } catch {
    // Generate new local secret below
  }

  const generated = crypto.randomBytes(32).toString("hex");
  fs.writeFileSync(secretFile, generated, { encoding: "utf8", mode: 0o600 });
  return generated;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt$${salt}$${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") {
    return false;
  }
  const [, salt, expectedHex] = parts;
  if (!salt || !expectedHex) {
    return false;
  }

  try {
    const derivedBuf = crypto.scryptSync(password, salt, 64);
    const expectedBuf = Buffer.from(expectedHex, "hex");
    if (derivedBuf.length !== expectedBuf.length) {
      return false;
    }
    return crypto.timingSafeEqual(derivedBuf, expectedBuf);
  } catch {
    return false;
  }
}

export function verifyAdminCredentials(
  email: string,
  password: string
): { valid: boolean; configured: boolean } {
  if (!isAdminEmail(email)) {
    return { valid: false, configured: true };
  }

  const envHash = process.env.ADMIN_PASSWORD_HASH?.trim();
  if (envHash) {
    return { valid: verifyPassword(password, envHash), configured: true };
  }

  const envPassword = process.env.ADMIN_PASSWORD;
  if (typeof envPassword === "string" && envPassword.length > 0) {
    const a = Buffer.from(password, "utf8");
    const b = Buffer.from(envPassword, "utf8");
    if (a.length !== b.length) {
      return { valid: false, configured: true };
    }
    return { valid: crypto.timingSafeEqual(a, b), configured: true };
  }

  return { valid: false, configured: false };
}

export function createSessionToken(user: AuthSessionUser): string {
  const secret = getAuthSecret();
  const nowSec = Math.floor(Date.now() / 1000);
  const effectiveRole: UserRole =
    user.role === "admin" && isAdminEmail(user.email) ? "admin" : "visitor";

  const payload: SessionPayload = {
    sub: user.id,
    name: user.fullName,
    email: user.email,
    role: effectiveRole,
    iat: nowSec,
    exp: nowSec + SESSION_TTL_SECONDS,
  };

  const encodedPayload = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url"
  );
  const signature = crypto
    .createHmac("sha256", secret)
    .update(encodedPayload)
    .digest("base64url");

  return `${encodedPayload}.${signature}`;
}

export function verifySessionToken(token: string): AuthSessionUser | null {
  if (!token || !token.includes(".")) {
    return null;
  }

  const [encodedPayload, providedSig] = token.split(".");
  if (!encodedPayload || !providedSig) {
    return null;
  }

  try {
    const secret = getAuthSecret();
    const expectedSig = crypto
      .createHmac("sha256", secret)
      .update(encodedPayload)
      .digest("base64url");

    const providedBuf = Buffer.from(providedSig, "utf8");
    const expectedBuf = Buffer.from(expectedSig, "utf8");
    if (
      providedBuf.length !== expectedBuf.length ||
      !crypto.timingSafeEqual(providedBuf, expectedBuf)
    ) {
      return null;
    }

    const decoded = JSON.parse(
      Buffer.from(encodedPayload, "base64url").toString("utf8")
    ) as Partial<SessionPayload>;

    const nowSec = Math.floor(Date.now() / 1000);
    if (
      !decoded.sub ||
      !decoded.name ||
      !decoded.email ||
      typeof decoded.exp !== "number" ||
      decoded.exp <= nowSec
    ) {
      return null;
    }

    // Never grant admin role unless email strictly matches the configured owner email
    const role: UserRole =
      decoded.role === "admin" && isAdminEmail(decoded.email)
        ? "admin"
        : "visitor";

    return {
      id: decoded.sub,
      fullName: decoded.name,
      email: decoded.email,
      role,
    };
  } catch {
    return null;
  }
}

export function isHttpsRequest(request: Request): boolean {
  const proto = request.headers.get("x-forwarded-proto");
  if (proto) {
    return proto.split(",")[0].trim().toLowerCase() === "https";
  }
  return request.url.startsWith("https://");
}

export function setSessionCookie(
  response: NextResponse,
  user: AuthSessionUser,
  secureCookie: boolean
): void {
  const token = createSessionToken(user);
  response.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: secureCookie,
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export function clearSessionCookie(
  response: NextResponse,
  secureCookie: boolean
): void {
  response.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: secureCookie,
    path: "/",
    maxAge: 0,
  });
}

export async function getCurrentVisitor(): Promise<AuthSessionUser | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!token) return null;
    return verifySessionToken(token);
  } catch {
    return null;
  }
}

export async function requireAdmin(): Promise<
  | { authorized: true; user: AuthSessionUser }
  | { authorized: false; status: 401 | 403; error: string }
> {
  const user = await getCurrentVisitor();
  if (!user) {
    return {
      authorized: false,
      status: 401,
      error: "Authentication required.",
    };
  }
  if (!isAdminSession(user)) {
    return {
      authorized: false,
      status: 403,
      error: "Forbidden: Administrator access only.",
    };
  }
  return { authorized: true, user };
}
