import { NextResponse } from "next/server";
import {
  hashPassword,
  isAdminEmail,
  isHttpsRequest,
  setSessionCookie,
} from "@/lib/auth";
import {
  createVisitor,
  DatabaseConfigurationError,
  DuplicateEmailError,
  findVisitorByEmail,
} from "@/lib/db";
import { sendRegistrationNotification } from "@/lib/mailer";
import {
  normalizeEmail,
  normalizeFullName,
  validateEmail,
  validateFullName,
  validateRegistrationPassword,
} from "@/lib/validation";

interface RegisterBody {
  fullName?: unknown;
  email?: unknown;
  password?: unknown;
}

export async function POST(request: Request) {
  let body: RegisterBody;
  try {
    body = (await request.json()) as RegisterBody;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  const fullName = normalizeFullName(body.fullName);
  const email = normalizeEmail(body.email);
  const password = typeof body.password === "string" ? body.password : "";

  const nameError = validateFullName(fullName);
  if (nameError) {
    return NextResponse.json(
      { ok: false, field: "fullName", error: nameError },
      { status: 400 }
    );
  }

  const emailError = validateEmail(email);
  if (emailError) {
    return NextResponse.json(
      { ok: false, field: "email", error: emailError },
      { status: 400 }
    );
  }

  // Strictly block public registration using the owner/admin email
  if (isAdminEmail(email)) {
    return NextResponse.json(
      {
        ok: false,
        field: "email",
        error:
          "This email is reserved for the website administrator. Public admin registration is disabled.",
      },
      { status: 403 }
    );
  }

  const passwordError = validateRegistrationPassword(password);
  if (passwordError) {
    return NextResponse.json(
      { ok: false, field: "password", error: passwordError },
      { status: 400 }
    );
  }

  try {
    const existing = await findVisitorByEmail(email);
    if (existing) {
      return NextResponse.json(
        {
          ok: false,
          field: "email",
          error:
            "An account with this email already exists. Please switch to Login.",
        },
        { status: 409 }
      );
    }

    const passwordHash = hashPassword(password);
    const visitor = await createVisitor({
      fullName,
      email,
      passwordHash,
    });

    const notification = await sendRegistrationNotification({
      fullName: visitor.fullName,
      email: visitor.email,
      registeredAt: visitor.createdAt,
    });

    const sessionUser = {
      id: visitor.id,
      fullName: visitor.fullName,
      email: visitor.email,
      role: "visitor" as const,
    };

    const response = NextResponse.json(
      {
        ok: true,
        user: sessionUser,
        notificationSent: notification.sent,
      },
      { status: 201 }
    );

    setSessionCookie(response, sessionUser, isHttpsRequest(request));

    return response;
  } catch (err) {
    if (err instanceof DuplicateEmailError) {
      return NextResponse.json(
        {
          ok: false,
          field: "email",
          error:
            "An account with this email already exists. Please switch to Login.",
        },
        { status: 409 }
      );
    }

    if (err instanceof DatabaseConfigurationError) {
      return NextResponse.json(
        { ok: false, error: err.message },
        { status: 503 }
      );
    }

    return NextResponse.json(
      {
        ok: false,
        error: "Unable to complete registration right now. Please try again.",
      },
      { status: 500 }
    );
  }
}
