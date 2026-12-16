import { NextResponse } from "next/server";
import {
  isAdminEmail,
  isHttpsRequest,
  setSessionCookie,
  verifyPassword,
} from "@/lib/auth";
import {
  DatabaseConfigurationError,
  findVisitorByEmail,
  updateLastLogin,
} from "@/lib/db";
import { normalizeEmail, validateEmail } from "@/lib/validation";

interface LoginBody {
  email?: unknown;
  password?: unknown;
}

export async function POST(request: Request) {
  let body: LoginBody;
  try {
    body = (await request.json()) as LoginBody;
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
      { ok: false, field: "email", error: emailError },
      { status: 400 }
    );
  }

  if (!password) {
    return NextResponse.json(
      { ok: false, field: "password", error: "Password is required." },
      { status: 400 }
    );
  }

  // Keep visitor login strictly separate from admin login
  if (isAdminEmail(email)) {
    return NextResponse.json(
      {
        ok: false,
        field: "email",
        error: "Administrator accounts must sign in at /admin/login.",
      },
      { status: 403 }
    );
  }

  try {
    const visitor = await findVisitorByEmail(email);
    if (!visitor || !verifyPassword(password, visitor.passwordHash)) {
      return NextResponse.json(
        { ok: false, error: "Invalid email address or password." },
        { status: 401 }
      );
    }

    await updateLastLogin(visitor.id);

    const sessionUser = {
      id: visitor.id,
      fullName: visitor.fullName,
      email: visitor.email,
      role: "visitor" as const,
    };

    const response = NextResponse.json(
      { ok: true, user: sessionUser },
      { status: 200 }
    );

    setSessionCookie(response, sessionUser, isHttpsRequest(request));

    return response;
  } catch (err) {
    if (err instanceof DatabaseConfigurationError) {
      return NextResponse.json(
        { ok: false, error: err.message },
        { status: 503 }
      );
    }

    return NextResponse.json(
      {
        ok: false,
        error: "Unable to sign in right now. Please try again.",
      },
      { status: 500 }
    );
  }
}
