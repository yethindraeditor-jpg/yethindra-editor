import { NextResponse } from "next/server";
import { parseAnalyticsRange } from "@/lib/analytics";
import { getAnalyticsSummary } from "@/lib/analytics-db";
import { requireAdmin } from "@/lib/auth";
import { DatabaseConfigurationError } from "@/lib/db";

export async function GET(request: Request) {
  const auth = await requireAdmin();
  if (!auth.authorized) {
    return NextResponse.json(
      { ok: false, error: auth.error },
      { status: auth.status }
    );
  }

  const { searchParams } = new URL(request.url);
  const range = parseAnalyticsRange(searchParams.get("range"));

  try {
    const summary = await getAnalyticsSummary(range);
    return NextResponse.json({ ok: true, summary }, { status: 200 });
  } catch (err) {
    if (err instanceof DatabaseConfigurationError) {
      return NextResponse.json(
        { ok: false, error: err.message },
        { status: 503 }
      );
    }
    return NextResponse.json(
      { ok: false, error: "Failed to load website analytics." },
      { status: 500 }
    );
  }
}
