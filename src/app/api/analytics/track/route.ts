import crypto from "node:crypto";
import { NextResponse } from "next/server";
import {
  checkTrackRateLimit,
  detectDeviceType,
  isObviousBot,
  isTrackablePublicPath,
  sanitizePagePath,
  sanitizeReferrerHost,
  sanitizeSessionId,
  sanitizeVisitorId,
} from "@/lib/analytics";
import { recordAnalyticsVisit } from "@/lib/analytics-db";
import { isHttpsRequest } from "@/lib/auth";
import { DatabaseConfigurationError } from "@/lib/db";

const VISITOR_COOKIE_NAME = "ye_vid";

interface TrackBody {
  visitorId?: unknown;
  sessionId?: unknown;
  pagePath?: unknown;
  referrer?: unknown;
  webdriver?: unknown;
}

function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  return realIp || "unknown-client";
}

function readCookieValue(request: Request, name: string): string | null {
  const raw = request.headers.get("cookie");
  if (!raw) return null;
  for (const part of raw.split(";")) {
    const idx = part.indexOf("=");
    if (idx < 0) continue;
    const key = part.slice(0, idx).trim();
    if (key === name) {
      return decodeURIComponent(part.slice(idx + 1).trim());
    }
  }
  return null;
}

export async function POST(request: Request) {
  const clientIp = getClientIp(request);
  if (!checkTrackRateLimit(clientIp)) {
    return NextResponse.json(
      { ok: false, error: "Too many tracking requests." },
      { status: 429 }
    );
  }

  let body: TrackBody = {};
  try {
    body = (await request.json()) as TrackBody;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  const userAgent = request.headers.get("user-agent") || "";
  if (isObviousBot(userAgent, body.webdriver === true)) {
    return NextResponse.json(
      { ok: true, tracked: false, reason: "bot_filtered" },
      { status: 200 }
    );
  }

  const pagePath = sanitizePagePath(body.pagePath);
  if (!isTrackablePublicPath(pagePath)) {
    return NextResponse.json(
      { ok: true, tracked: false, reason: "excluded_path" },
      { status: 200 }
    );
  }

  const visitorId =
    sanitizeVisitorId(body.visitorId) ??
    sanitizeVisitorId(readCookieValue(request, VISITOR_COOKIE_NAME)) ??
    `vid_${crypto.randomUUID().replace(/-/g, "")}`;

  const sessionId =
    sanitizeSessionId(body.sessionId) ??
    `ses_${crypto.randomUUID().replace(/-/g, "")}`;

  const hostHeader = request.headers.get("host") || "";
  const referrerHost = sanitizeReferrerHost(
    body.referrer ?? request.headers.get("referer"),
    hostHeader
  );
  const deviceType = detectDeviceType(userAgent);

  try {
    const result = await recordAnalyticsVisit({
      visitorId,
      sessionId,
      pagePath,
      referrerHost,
      deviceType,
    });

    const response = NextResponse.json(
      {
        ok: true,
        tracked: !result.deduplicated,
        deduplicated: result.deduplicated,
        visitorId: result.visitorId,
        sessionId: result.sessionId,
        isReturning: result.isReturning,
      },
      { status: 200 }
    );

    response.cookies.set(VISITOR_COOKIE_NAME, result.visitorId, {
      httpOnly: true,
      sameSite: "lax",
      secure: isHttpsRequest(request),
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
    });

    return response;
  } catch (err) {
    if (err instanceof DatabaseConfigurationError) {
      return NextResponse.json(
        { ok: false, error: err.message },
        { status: 503 }
      );
    }
    return NextResponse.json(
      { ok: false, error: "Unable to record analytics event." },
      { status: 500 }
    );
  }
}
