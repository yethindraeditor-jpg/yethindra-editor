import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import {
  getPortfolioContent,
  resetPortfolioContent,
  savePortfolioContent,
  type PortfolioContentBundle,
} from "@/lib/content-store";
import { DatabaseConfigurationError } from "@/lib/db";

export async function GET() {
  const auth = await requireAdmin();
  if (!auth.authorized) {
    return NextResponse.json(
      { ok: false, error: auth.error },
      { status: auth.status }
    );
  }

  try {
    const content = await getPortfolioContent();
    return NextResponse.json({ ok: true, content }, { status: 200 });
  } catch (err) {
    if (err instanceof DatabaseConfigurationError) {
      return NextResponse.json(
        { ok: false, error: err.message },
        { status: 503 }
      );
    }
    return NextResponse.json(
      { ok: false, error: "Failed to load portfolio content." },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  const auth = await requireAdmin();
  if (!auth.authorized) {
    return NextResponse.json(
      { ok: false, error: auth.error },
      { status: auth.status }
    );
  }

  let body: { content?: PortfolioContentBundle };
  try {
    body = (await request.json()) as { content?: PortfolioContentBundle };
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  if (!body.content || typeof body.content !== "object") {
    return NextResponse.json(
      { ok: false, error: "Missing content payload." },
      { status: 400 }
    );
  }

  try {
    const saved = await savePortfolioContent(body.content);
    return NextResponse.json({ ok: true, content: saved }, { status: 200 });
  } catch (err) {
    if (err instanceof DatabaseConfigurationError) {
      return NextResponse.json(
        { ok: false, error: err.message },
        { status: 503 }
      );
    }
    return NextResponse.json(
      { ok: false, error: "Failed to save portfolio content." },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  const auth = await requireAdmin();
  if (!auth.authorized) {
    return NextResponse.json(
      { ok: false, error: auth.error },
      { status: auth.status }
    );
  }

  try {
    const defaults = await resetPortfolioContent();
    return NextResponse.json({ ok: true, content: defaults }, { status: 200 });
  } catch (err) {
    if (err instanceof DatabaseConfigurationError) {
      return NextResponse.json(
        { ok: false, error: err.message },
        { status: 503 }
      );
    }
    return NextResponse.json(
      { ok: false, error: "Failed to reset portfolio content." },
      { status: 500 }
    );
  }
}
