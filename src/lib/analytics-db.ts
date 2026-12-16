import crypto from "node:crypto";
import {
  buildAnalyticsSummary,
  type AnalyticsDashboardSummary,
  type AnalyticsPageViewRow,
  type AnalyticsRange,
  type AnalyticsSessionRow,
  type DeviceType,
} from "./analytics";
import {
  ensureTursoTables,
  getSqliteDb,
  getSupabaseConfig,
  resolveDriver,
  tursoExecute,
} from "./db";

const PAGE_VIEW_DEDUPE_MS = 10_000;

export interface RecordAnalyticsInput {
  visitorId: string;
  sessionId: string;
  pagePath: string;
  referrerHost: string;
  deviceType: DeviceType;
}

export interface RecordAnalyticsResult {
  visitorId: string;
  sessionId: string;
  isReturning: boolean;
  deduplicated: boolean;
}

function asBool(val: unknown): boolean {
  return val === true || val === 1 || val === "1" || val === "true";
}

function asDeviceType(val: unknown): DeviceType {
  if (val === "mobile" || val === "tablet" || val === "desktop") return val;
  return "desktop";
}

function mapSessionRow(row: Record<string, unknown>): AnalyticsSessionRow {
  return {
    sessionId: String(row.session_id ?? ""),
    visitorId: String(row.visitor_id ?? ""),
    startedAt: String(row.started_at ?? ""),
    lastActivityAt: String(row.last_activity_at ?? ""),
    landingPage: String(row.landing_page ?? "/"),
    pageViews: Number(row.page_views ?? 1) || 1,
    isReturning: asBool(row.is_returning),
    referrerHost: String(row.referrer_host ?? ""),
    deviceType: asDeviceType(row.device_type),
  };
}

function mapPageViewRow(row: Record<string, unknown>): AnalyticsPageViewRow {
  return {
    id: String(row.id ?? ""),
    sessionId: String(row.session_id ?? ""),
    visitorId: String(row.visitor_id ?? ""),
    pagePath: String(row.page_path ?? "/"),
    viewedAt: String(row.viewed_at ?? ""),
    isReturning: asBool(row.is_returning),
    deviceType: asDeviceType(row.device_type),
    referrerHost: String(row.referrer_host ?? ""),
  };
}

export async function recordAnalyticsVisit(
  input: RecordAnalyticsInput
): Promise<RecordAnalyticsResult> {
  const nowIso = new Date().toISOString();
  const nowMs = Date.now();
  const driver = resolveDriver();

  if (driver === "sqlite") {
    const db = getSqliteDb();

    const existingSession = db
      .prepare(
        "SELECT session_id, is_returning, page_views FROM analytics_sessions WHERE session_id = ? LIMIT 1"
      )
      .get(input.sessionId);

    if (existingSession) {
      const recentHit = db
        .prepare(
          "SELECT viewed_at FROM analytics_page_views WHERE session_id = ? AND page_path = ? ORDER BY viewed_at DESC LIMIT 1"
        )
        .get(input.sessionId, input.pagePath);

      if (recentHit?.viewed_at) {
        const elapsed = nowMs - new Date(String(recentHit.viewed_at)).getTime();
        if (elapsed >= 0 && elapsed < PAGE_VIEW_DEDUPE_MS) {
          return {
            visitorId: input.visitorId,
            sessionId: input.sessionId,
            isReturning: asBool(existingSession.is_returning),
            deduplicated: true,
          };
        }
      }

      const isReturning = asBool(existingSession.is_returning);
      db.prepare(
        "UPDATE analytics_sessions SET last_activity_at = ?, page_views = page_views + 1 WHERE session_id = ?"
      ).run(nowIso, input.sessionId);
      db.prepare(
        "UPDATE analytics_visitors SET last_seen_at = ?, last_page = ? WHERE visitor_id = ?"
      ).run(nowIso, input.pagePath, input.visitorId);
      db.prepare(
        "INSERT INTO analytics_page_views (id, session_id, visitor_id, page_path, viewed_at, is_returning, device_type, referrer_host) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
      ).run(
        crypto.randomUUID(),
        input.sessionId,
        input.visitorId,
        input.pagePath,
        nowIso,
        isReturning ? 1 : 0,
        input.deviceType,
        input.referrerHost
      );

      return {
        visitorId: input.visitorId,
        sessionId: input.sessionId,
        isReturning,
        deduplicated: false,
      };
    }

    const existingVisitor = db
      .prepare(
        "SELECT visitor_id, visit_count FROM analytics_visitors WHERE visitor_id = ? LIMIT 1"
      )
      .get(input.visitorId);

    const isReturning = Boolean(existingVisitor);
    if (existingVisitor) {
      db.prepare(
        "UPDATE analytics_visitors SET last_seen_at = ?, visit_count = visit_count + 1, last_page = ? WHERE visitor_id = ?"
      ).run(nowIso, input.pagePath, input.visitorId);
    } else {
      db.prepare(
        "INSERT INTO analytics_visitors (visitor_id, first_seen_at, last_seen_at, visit_count, last_page) VALUES (?, ?, ?, 1, ?)"
      ).run(input.visitorId, nowIso, nowIso, input.pagePath);
    }

    db.prepare(
      "INSERT INTO analytics_sessions (session_id, visitor_id, started_at, last_activity_at, landing_page, page_views, is_returning, referrer_host, device_type) VALUES (?, ?, ?, ?, ?, 1, ?, ?, ?)"
    ).run(
      input.sessionId,
      input.visitorId,
      nowIso,
      nowIso,
      input.pagePath,
      isReturning ? 1 : 0,
      input.referrerHost,
      input.deviceType
    );

    db.prepare(
      "INSERT INTO analytics_page_views (id, session_id, visitor_id, page_path, viewed_at, is_returning, device_type, referrer_host) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
    ).run(
      crypto.randomUUID(),
      input.sessionId,
      input.visitorId,
      input.pagePath,
      nowIso,
      isReturning ? 1 : 0,
      input.deviceType,
      input.referrerHost
    );

    return {
      visitorId: input.visitorId,
      sessionId: input.sessionId,
      isReturning,
      deduplicated: false,
    };
  }

  if (driver === "turso") {
    await ensureTursoTables();

    const sessionRows = await tursoExecute(
      "SELECT session_id, is_returning FROM analytics_sessions WHERE session_id = ? LIMIT 1",
      [input.sessionId]
    );
    const existingSession = sessionRows[0];

    if (existingSession) {
      const recentHits = await tursoExecute(
        "SELECT viewed_at FROM analytics_page_views WHERE session_id = ? AND page_path = ? ORDER BY viewed_at DESC LIMIT 1",
        [input.sessionId, input.pagePath]
      );
      if (recentHits[0]?.viewed_at) {
        const elapsed =
          nowMs - new Date(String(recentHits[0].viewed_at)).getTime();
        if (elapsed >= 0 && elapsed < PAGE_VIEW_DEDUPE_MS) {
          return {
            visitorId: input.visitorId,
            sessionId: input.sessionId,
            isReturning: asBool(existingSession.is_returning),
            deduplicated: true,
          };
        }
      }

      const isReturning = asBool(existingSession.is_returning);
      await tursoExecute(
        "UPDATE analytics_sessions SET last_activity_at = ?, page_views = page_views + 1 WHERE session_id = ?",
        [nowIso, input.sessionId]
      );
      await tursoExecute(
        "UPDATE analytics_visitors SET last_seen_at = ?, last_page = ? WHERE visitor_id = ?",
        [nowIso, input.pagePath, input.visitorId]
      );
      await tursoExecute(
        "INSERT INTO analytics_page_views (id, session_id, visitor_id, page_path, viewed_at, is_returning, device_type, referrer_host) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
        [
          crypto.randomUUID(),
          input.sessionId,
          input.visitorId,
          input.pagePath,
          nowIso,
          isReturning ? 1 : 0,
          input.deviceType,
          input.referrerHost,
        ]
      );

      return {
        visitorId: input.visitorId,
        sessionId: input.sessionId,
        isReturning,
        deduplicated: false,
      };
    }

    const visitorRows = await tursoExecute(
      "SELECT visitor_id FROM analytics_visitors WHERE visitor_id = ? LIMIT 1",
      [input.visitorId]
    );
    const isReturning = visitorRows.length > 0;

    if (isReturning) {
      await tursoExecute(
        "UPDATE analytics_visitors SET last_seen_at = ?, visit_count = visit_count + 1, last_page = ? WHERE visitor_id = ?",
        [nowIso, input.pagePath, input.visitorId]
      );
    } else {
      await tursoExecute(
        "INSERT INTO analytics_visitors (visitor_id, first_seen_at, last_seen_at, visit_count, last_page) VALUES (?, ?, ?, 1, ?)",
        [input.visitorId, nowIso, nowIso, input.pagePath]
      );
    }

    await tursoExecute(
      "INSERT INTO analytics_sessions (session_id, visitor_id, started_at, last_activity_at, landing_page, page_views, is_returning, referrer_host, device_type) VALUES (?, ?, ?, ?, ?, 1, ?, ?, ?)",
      [
        input.sessionId,
        input.visitorId,
        nowIso,
        nowIso,
        input.pagePath,
        isReturning ? 1 : 0,
        input.referrerHost,
        input.deviceType,
      ]
    );
    await tursoExecute(
      "INSERT INTO analytics_page_views (id, session_id, visitor_id, page_path, viewed_at, is_returning, device_type, referrer_host) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
      [
        crypto.randomUUID(),
        input.sessionId,
        input.visitorId,
        input.pagePath,
        nowIso,
        isReturning ? 1 : 0,
        input.deviceType,
        input.referrerHost,
      ]
    );

    return {
      visitorId: input.visitorId,
      sessionId: input.sessionId,
      isReturning,
      deduplicated: false,
    };
  }

  // SUPABASE REST DRIVER
  const { url, key } = getSupabaseConfig();
  const headers = {
    apikey: key,
    Authorization: `Bearer ${key}`,
    "Content-Type": "application/json",
  };

  const sessionRes = await fetch(
    `${url}/rest/v1/analytics_sessions?session_id=eq.${encodeURIComponent(
      input.sessionId
    )}&select=session_id,is_returning,page_views&limit=1`,
    { headers }
  );
  if (!sessionRes.ok) {
    throw new Error(`Supabase session lookup failed (${sessionRes.status})`);
  }
  const existingSessions = (await sessionRes.json()) as Array<
    Record<string, unknown>
  >;
  const existingSession = existingSessions[0];

  if (existingSession) {
    const recentRes = await fetch(
      `${url}/rest/v1/analytics_page_views?session_id=eq.${encodeURIComponent(
        input.sessionId
      )}&page_path=eq.${encodeURIComponent(
        input.pagePath
      )}&select=viewed_at&order=viewed_at.desc&limit=1`,
      { headers }
    );
    if (recentRes.ok) {
      const recentRows = (await recentRes.json()) as Array<
        Record<string, unknown>
      >;
      if (recentRows[0]?.viewed_at) {
        const elapsed =
          nowMs - new Date(String(recentRows[0].viewed_at)).getTime();
        if (elapsed >= 0 && elapsed < PAGE_VIEW_DEDUPE_MS) {
          return {
            visitorId: input.visitorId,
            sessionId: input.sessionId,
            isReturning: asBool(existingSession.is_returning),
            deduplicated: true,
          };
        }
      }
    }

    const isReturning = asBool(existingSession.is_returning);
    const nextPageViews = (Number(existingSession.page_views ?? 1) || 1) + 1;

    await Promise.all([
      fetch(
        `${url}/rest/v1/analytics_sessions?session_id=eq.${encodeURIComponent(
          input.sessionId
        )}`,
        {
          method: "PATCH",
          headers,
          body: JSON.stringify({
            last_activity_at: nowIso,
            page_views: nextPageViews,
          }),
        }
      ),
      fetch(
        `${url}/rest/v1/analytics_visitors?visitor_id=eq.${encodeURIComponent(
          input.visitorId
        )}`,
        {
          method: "PATCH",
          headers,
          body: JSON.stringify({
            last_seen_at: nowIso,
            last_page: input.pagePath,
          }),
        }
      ),
      fetch(`${url}/rest/v1/analytics_page_views`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          id: crypto.randomUUID(),
          session_id: input.sessionId,
          visitor_id: input.visitorId,
          page_path: input.pagePath,
          viewed_at: nowIso,
          is_returning: isReturning,
          device_type: input.deviceType,
          referrer_host: input.referrerHost,
        }),
      }),
    ]);

    return {
      visitorId: input.visitorId,
      sessionId: input.sessionId,
      isReturning,
      deduplicated: false,
    };
  }

  const visitorRes = await fetch(
    `${url}/rest/v1/analytics_visitors?visitor_id=eq.${encodeURIComponent(
      input.visitorId
    )}&select=visitor_id,visit_count&limit=1`,
    { headers }
  );
  if (!visitorRes.ok) {
    throw new Error(`Supabase visitor lookup failed (${visitorRes.status})`);
  }
  const existingVisitors = (await visitorRes.json()) as Array<
    Record<string, unknown>
  >;
  const existingVisitor = existingVisitors[0];
  const isReturning = Boolean(existingVisitor);

  if (existingVisitor) {
    const nextVisits = (Number(existingVisitor.visit_count ?? 1) || 1) + 1;
    await fetch(
      `${url}/rest/v1/analytics_visitors?visitor_id=eq.${encodeURIComponent(
        input.visitorId
      )}`,
      {
        method: "PATCH",
        headers,
        body: JSON.stringify({
          last_seen_at: nowIso,
          visit_count: nextVisits,
          last_page: input.pagePath,
        }),
      }
    );
  } else {
    const insertVisitorRes = await fetch(`${url}/rest/v1/analytics_visitors`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        visitor_id: input.visitorId,
        first_seen_at: nowIso,
        last_seen_at: nowIso,
        visit_count: 1,
        last_page: input.pagePath,
      }),
    });
    if (!insertVisitorRes.ok && insertVisitorRes.status !== 409) {
      throw new Error(
        `Supabase visitor insert failed (${insertVisitorRes.status})`
      );
    }
  }

  const insertSessionRes = await fetch(`${url}/rest/v1/analytics_sessions`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      session_id: input.sessionId,
      visitor_id: input.visitorId,
      started_at: nowIso,
      last_activity_at: nowIso,
      landing_page: input.pagePath,
      page_views: 1,
      is_returning: isReturning,
      referrer_host: input.referrerHost,
      device_type: input.deviceType,
    }),
  });
  if (!insertSessionRes.ok && insertSessionRes.status !== 409) {
    throw new Error(
      `Supabase session insert failed (${insertSessionRes.status})`
    );
  }

  const insertPvRes = await fetch(`${url}/rest/v1/analytics_page_views`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      id: crypto.randomUUID(),
      session_id: input.sessionId,
      visitor_id: input.visitorId,
      page_path: input.pagePath,
      viewed_at: nowIso,
      is_returning: isReturning,
      device_type: input.deviceType,
      referrer_host: input.referrerHost,
    }),
  });
  if (!insertPvRes.ok) {
    throw new Error(`Supabase page view insert failed (${insertPvRes.status})`);
  }

  return {
    visitorId: input.visitorId,
    sessionId: input.sessionId,
    isReturning,
    deduplicated: false,
  };
}

export async function getAnalyticsSummary(
  range: AnalyticsRange
): Promise<AnalyticsDashboardSummary> {
  const driver = resolveDriver();
  let sessions: AnalyticsSessionRow[] = [];
  let pageViews: AnalyticsPageViewRow[] = [];

  if (driver === "sqlite") {
    const db = getSqliteDb();
    sessions = db
      .prepare(
        "SELECT session_id, visitor_id, started_at, last_activity_at, landing_page, page_views, is_returning, referrer_host, device_type FROM analytics_sessions ORDER BY started_at DESC LIMIT 25000"
      )
      .all()
      .map(mapSessionRow);
    pageViews = db
      .prepare(
        "SELECT id, session_id, visitor_id, page_path, viewed_at, is_returning, device_type, referrer_host FROM analytics_page_views ORDER BY viewed_at DESC LIMIT 50000"
      )
      .all()
      .map(mapPageViewRow);
  } else if (driver === "turso") {
    await ensureTursoTables();
    const [sRows, pvRows] = await Promise.all([
      tursoExecute(
        "SELECT session_id, visitor_id, started_at, last_activity_at, landing_page, page_views, is_returning, referrer_host, device_type FROM analytics_sessions ORDER BY started_at DESC LIMIT 25000"
      ),
      tursoExecute(
        "SELECT id, session_id, visitor_id, page_path, viewed_at, is_returning, device_type, referrer_host FROM analytics_page_views ORDER BY viewed_at DESC LIMIT 50000"
      ),
    ]);
    sessions = sRows.map(mapSessionRow);
    pageViews = pvRows.map(mapPageViewRow);
  } else {
    const { url, key } = getSupabaseConfig();
    const headers = {
      apikey: key,
      Authorization: `Bearer ${key}`,
    };

    const [sRes, pvRes] = await Promise.all([
      fetch(
        `${url}/rest/v1/analytics_sessions?select=session_id,visitor_id,started_at,last_activity_at,landing_page,page_views,is_returning,referrer_host,device_type&order=started_at.desc&limit=10000`,
        { headers }
      ),
      fetch(
        `${url}/rest/v1/analytics_page_views?select=id,session_id,visitor_id,page_path,viewed_at,is_returning,device_type,referrer_host&order=viewed_at.desc&limit=10000`,
        { headers }
      ),
    ]);

    if (!sRes.ok) {
      throw new Error(`Supabase sessions query failed (${sRes.status})`);
    }
    if (!pvRes.ok) {
      throw new Error(`Supabase page views query failed (${pvRes.status})`);
    }

    const sRows = (await sRes.json()) as Array<Record<string, unknown>>;
    const pvRows = (await pvRes.json()) as Array<Record<string, unknown>>;
    sessions = sRows.map(mapSessionRow);
    pageViews = pvRows.map(mapPageViewRow);
  }

  return buildAnalyticsSummary({
    range,
    storageDriver: driver,
    sessions,
    pageViews,
  });
}
