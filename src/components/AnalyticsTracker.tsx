"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

const VISITOR_STORAGE_KEY = "ye_visitor_id";
const SESSION_STORAGE_KEY = "ye_visit_session";
const SESSION_TIMEOUT_MS = 30 * 60 * 1000;

function generateRandomToken(prefix: "vid" | "ses"): string {
  const raw =
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID().replace(/-/g, "")
      : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 12)}`;
  return `${prefix}_${raw}`;
}

function getOrCreateVisitorId(): string {
  try {
    const existing = window.localStorage.getItem(VISITOR_STORAGE_KEY);
    if (existing && /^vid_[a-zA-Z0-9_-]{8,64}$/.test(existing)) {
      return existing;
    }
    const created = generateRandomToken("vid");
    window.localStorage.setItem(VISITOR_STORAGE_KEY, created);
    return created;
  } catch {
    return generateRandomToken("vid");
  }
}

function getOrCreateSessionId(nowMs: number): string {
  try {
    const raw = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { id?: string; lastPingAt?: number };
      if (
        parsed?.id &&
        /^ses_[a-zA-Z0-9_-]{8,64}$/.test(parsed.id) &&
        typeof parsed.lastPingAt === "number" &&
        nowMs - parsed.lastPingAt < SESSION_TIMEOUT_MS
      ) {
        window.sessionStorage.setItem(
          SESSION_STORAGE_KEY,
          JSON.stringify({ id: parsed.id, lastPingAt: nowMs })
        );
        return parsed.id;
      }
    }
    const created = generateRandomToken("ses");
    window.sessionStorage.setItem(
      SESSION_STORAGE_KEY,
      JSON.stringify({ id: created, lastPingAt: nowMs })
    );
    return created;
  } catch {
    return generateRandomToken("ses");
  }
}

export function AnalyticsTracker() {
  const pathname = usePathname() || "/";
  const lastTrackedRef = useRef<{ path: string; at: number } | null>(null);

  useEffect(() => {
    if (pathname.startsWith("/admin")) return;

    const nowMs = Date.now();
    if (
      lastTrackedRef.current &&
      lastTrackedRef.current.path === pathname &&
      nowMs - lastTrackedRef.current.at < 10_000
    ) {
      return;
    }
    lastTrackedRef.current = { path: pathname, at: nowMs };

    const visitorId = getOrCreateVisitorId();
    const sessionId = getOrCreateSessionId(nowMs);

    const payload = {
      visitorId,
      sessionId,
      pagePath: pathname,
      referrer: document.referrer || "",
      webdriver: Boolean(navigator.webdriver),
    };

    void fetch("/api/analytics/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      keepalive: true,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { visitorId?: string; sessionId?: string } | null) => {
        if (!data) return;
        try {
          if (data.visitorId) {
            window.localStorage.setItem(VISITOR_STORAGE_KEY, data.visitorId);
          }
          if (data.sessionId) {
            window.sessionStorage.setItem(
              SESSION_STORAGE_KEY,
              JSON.stringify({ id: data.sessionId, lastPingAt: Date.now() })
            );
          }
        } catch {
          // Ignore storage restrictions
        }
      })
      .catch(() => {
        // Non-blocking analytics call
      });
  }, [pathname]);

  return null;
}
