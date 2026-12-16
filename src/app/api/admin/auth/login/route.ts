import { NextResponse } from "next/server";
import { siteConfig } from "@/data/portfolio";
import {
  getAdminEmail,
  isAdminEmail,
  isHttpsRequest,
  setSessionCookie,
  verifyAdminCredentials,
} from "@/lib/auth";
import { normalizeEmail, validateEmail } from "@/lib/validation";

interface AdminLoginBody {
  email?: unknown;
  password?: unknown;
}

export async function POST(request: Request) {
  let body: AdminLoginBody;
  try {
    body = (await request.json()) as AdminLoginBody;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  const email = normalizeEmail(body.email);
  const password = typeof body.password === "string" ? body.password : "";

  const emailError = validateEmail(email);
  if (emailError) {
    return NextResponse.json(
      { ok: false, error: emailError },
      { status: 400 }
    );
  }

  if (!password) {
    return NextResponse.json(
      { ok: false, error: "Administrator password is required." },
      { status: 400 }
    );
  }

  if (!isAdminEmail(email)) {
    return NextResponse.json(
      {
        ok: false,
        error: "Access denied. Only the authorized owner account can sign in here.",
      },
      { status: 403 }
    );
  }

  const check = verifyAdminCredentials(email, password);
  if (!check.configured) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Admin password is not configured on the server. Add ADMIN_PASSWORD (or ADMIN_PASSWORD_HASH) in .env.local.",
      },
      { status: 503 }
    );
  }

  if (!check.valid) {
    return NextResponse.json(
      { ok: false, error: "Invalid administrator email or password." },
      { status: 401 }
    );
  }

  const adminUser = {
    id: "admin-owner",
    fullName: siteConfig.ownerName,
    email: getAdminEmail(),
    role: "admin" as const,
  };

  const response = NextResponse.json(
    { ok: true, user: adminUser, redirectTo: "/admin" },
    { status: 200 }
  );
  setSessionCookie(response, adminUser, isHttpsRequest(request));
  return response;
}
