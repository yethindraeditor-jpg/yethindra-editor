import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { DatabaseConfigurationError, listVisitors } from "@/lib/db";

export async function GET() {
  const auth = await requireAdmin();
  if (!auth.authorized) {
    return NextResponse.json(
      { ok: false, error: auth.error },
      { status: auth.status }
    );
  }

  try {
    const visitors = await listVisitors();
    return NextResponse.json({ ok: true, visitors }, { status: 200 });
  } catch (err) {
    if (err instanceof DatabaseConfigurationError) {
      return NextResponse.json(
        { ok: false, error: err.message },
        { status: 503 }
      );
    }
    return NextResponse.json(
      { ok: false, error: "Failed to load registered visitors." },
      { status: 500 }
    );
  }
}
