export type AnalyticsRange = "today" | "7d" | "30d" | "90d" | "all";
export type DeviceType = "desktop" | "mobile" | "tablet";

export interface AnalyticsSessionRow {
  sessionId: string;
  visitorId: string;
  startedAt: string;
  lastActivityAt: string;
  landingPage: string;
  pageViews: number;
  isReturning: boolean;
  referrerHost: string;
  deviceType: DeviceType;
}

export interface AnalyticsPageViewRow {
  id: string;
  sessionId: string;
  visitorId: string;
  pagePath: string;
  viewedAt: string;
  isReturning: boolean;
  deviceType: DeviceType;
  referrerHost: string;
}

export interface DailyVisitorPoint {
  date: string;
  label: string;
  visitors: number;
  uniqueVisitors: number;
  pageViews: number;
}

export interface MonthlyVisitorPoint {
  month: string;
  label: string;
  visitors: number;
  uniqueVisitors: number;
  pageViews: number;
}

export interface TopPageStat {
  pagePath: string;
  views: number;
  uniqueVisitors: number;
}

export interface RecentActivityItem {
  id: string;
  visitorTag: string;
  pagePath: string;
  viewedAt: string;
  isReturning: boolean;
  deviceType: DeviceType;
  referrerHost: string;
}

export interface AnalyticsDashboardSummary {
  range: AnalyticsRange;
  storageDriver: "supabase" | "turso" | "sqlite";
  generatedAt: string;
  milestones: {
    todayVisitors: number;
    todayUniqueVisitors: number;
    yesterdayVisitors: number;
    yesterdayUniqueVisitors: number;
    thisWeekVisitors: number;
    thisWeekUniqueVisitors: number;
    thisMonthVisitors: number;
    thisMonthUniqueVisitors: number;
  };
  metrics: {
    totalVisitors: number;
    uniqueVisitors: number;
    totalPageViews: number;
    newVisitors: number;
    returningVisitors: number;
  };
  dailyStats: DailyVisitorPoint[];
  monthlyStats: MonthlyVisitorPoint[];
  topPages: TopPageStat[];
  recentActivity: RecentActivityItem[];
}

const STUDIO_TIMEZONE = "Asia/Kolkata";

const BOT_UA_PATTERN =
  /bot|crawl|spider|slurp|mediapartners|facebookexternalhit|bingpreview|headlesschrome|puppeteer|playwright|lighthouse|pagespeed|curl\/|wget\/|python-requests|go-http-client|axios\/|node-fetch|postmanruntime|uptimerobot|pingdom|semrush|ahrefs|mj12bot|dotbot|bytespider|gptbot|claudebot|anthropic|perplexitybot/i;

export function isObviousBot(userAgent: string, isWebdriver?: boolean): boolean {
  if (isWebdriver === true) return true;
  const trimmed = userAgent.trim();
  if (!trimmed || trimmed.length < 8) return true;
  return BOT_UA_PATTERN.test(trimmed);
}

export function detectDeviceType(userAgent: string): DeviceType {
  const ua = userAgent.toLowerCase();
  if (/ipad|tablet|playbook|silk|android(?!.*mobi)/.test(ua)) {
    return "tablet";
  }
  if (/mobi|iphone|ipod|android.*mobile|windows phone|blackberry/.test(ua)) {
    return "mobile";
  }
  return "desktop";
}

export function sanitizePagePath(raw: unknown): string {
  if (typeof raw !== "string") return "/";
  const trimmed = raw.trim();
  if (!trimmed.startsWith("/")) return "/";
  const withoutQuery = trimmed.split("?")[0].split("#")[0];
  if (!withoutQuery || withoutQuery === "/") return "/";
  return withoutQuery.slice(0, 160).replace(/\/+$/, "") || "/";
}

export function isTrackablePublicPath(pagePath: string): boolean {
  if (pagePath === "/admin" || pagePath.startsWith("/admin/")) return false;
  if (pagePath.startsWith("/api/")) return false;
  return true;
}

export function sanitizeReferrerHost(raw: unknown, currentHost?: string): string {
  if (typeof raw !== "string") return "";
  const trimmed = raw.trim();
  if (!trimmed) return "";
  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.toLowerCase().replace(/^www\./, "");
    const ownHost = (currentHost || "").toLowerCase().split(":")[0].replace(/^www\./, "");
    if (!host || host === ownHost) return "";
    return host.slice(0, 120);
  } catch {
    return "";
  }
}

export function sanitizeVisitorId(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  return /^vid_[a-zA-Z0-9_-]{8,64}$/.test(trimmed) ? trimmed : null;
}

export function sanitizeSessionId(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  return /^ses_[a-zA-Z0-9_-]{8,64}$/.test(trimmed) ? trimmed : null;
}

export function parseAnalyticsRange(raw: string | null): AnalyticsRange {
  if (
    raw === "today" ||
    raw === "7d" ||
    raw === "30d" ||
    raw === "90d" ||
    raw === "all"
  ) {
    return raw;
  }
  return "30d";
}

// In-memory burst rate limiter (sliding window per IP, max 45 hits / 60s)
const RATE_WINDOW_MS = 60_000;
const RATE_MAX_HITS = 45;
const rateBuckets = new Map<string, number[]>();

export function checkTrackRateLimit(clientKey: string, nowMs = Date.now()): boolean {
  const cutoff = nowMs - RATE_WINDOW_MS;
  const hits = (rateBuckets.get(clientKey) ?? []).filter((ts) => ts > cutoff);
  if (hits.length >= RATE_MAX_HITS) {
    rateBuckets.set(clientKey, hits);
    return false;
  }
  hits.push(nowMs);
  rateBuckets.set(clientKey, hits);

  if (rateBuckets.size > 2000) {
    for (const [key, timestamps] of rateBuckets.entries()) {
      const fresh = timestamps.filter((ts) => ts > cutoff);
      if (fresh.length === 0) {
        rateBuckets.delete(key);
      } else {
        rateBuckets.set(key, fresh);
      }
    }
  }
  return true;
}

function getDateKeyInStudioTz(isoString: string): string {
  try {
    const dt = new Date(isoString);
    if (Number.isNaN(dt.getTime())) return "";
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: STUDIO_TIMEZONE,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(dt);
  } catch {
    return "";
  }
}

function shiftDateKey(dateKey: string, deltaDays: number): string {
  const [y, m, d] = dateKey.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays));
  return dt.toISOString().slice(0, 10);
}

function formatDayLabel(dateKey: string): string {
  const [y, m, d] = dateKey.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(dt);
}

function formatMonthLabel(monthKey: string): string {
  const [y, m] = monthKey.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, 1));
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(dt);
}

function getWeekStartKey(todayKey: string): string {
  const [y, m, d] = todayKey.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  const dayOfWeek = dt.getUTCDay(); // 0 = Sun, 1 = Mon...
  const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  return shiftDateKey(todayKey, diffToMonday);
}

function formatVisitorTag(visitorId: string): string {
  const tail = visitorId.replace(/^vid_/, "").slice(-6).toUpperCase();
  return `VIS-${tail || "ANON"}`;
}

export function buildAnalyticsSummary(params: {
  range: AnalyticsRange;
  storageDriver: "supabase" | "turso" | "sqlite";
  sessions: AnalyticsSessionRow[];
  pageViews: AnalyticsPageViewRow[];
  now?: Date;
}): AnalyticsDashboardSummary {
  const now = params.now ?? new Date();
  const todayKey = getDateKeyInStudioTz(now.toISOString());
  const yesterdayKey = shiftDateKey(todayKey, -1);
  const weekStartKey = getWeekStartKey(todayKey);
  const monthPrefix = todayKey.slice(0, 7);

  // Global milestone counts (always computed across stored history)
  const todaySessionVisitors = new Set<string>();
  const yesterdaySessionVisitors = new Set<string>();
  const weekSessionVisitors = new Set<string>();
  const monthSessionVisitors = new Set<string>();
  let todayVisitors = 0;
  let yesterdayVisitors = 0;
  let thisWeekVisitors = 0;
  let thisMonthVisitors = 0;

  for (const s of params.sessions) {
    const day = getDateKeyInStudioTz(s.startedAt);
    if (!day) continue;
    if (day === todayKey) {
      todayVisitors += 1;
      todaySessionVisitors.add(s.visitorId);
    }
    if (day === yesterdayKey) {
      yesterdayVisitors += 1;
      yesterdaySessionVisitors.add(s.visitorId);
    }
    if (day >= weekStartKey && day <= todayKey) {
      thisWeekVisitors += 1;
      weekSessionVisitors.add(s.visitorId);
    }
    if (day.startsWith(monthPrefix)) {
      thisMonthVisitors += 1;
      monthSessionVisitors.add(s.visitorId);
    }
  }

  // Range start date key
  let rangeStartKey = "";
  if (params.range === "today") rangeStartKey = todayKey;
  else if (params.range === "7d") rangeStartKey = shiftDateKey(todayKey, -6);
  else if (params.range === "30d") rangeStartKey = shiftDateKey(todayKey, -29);
  else if (params.range === "90d") rangeStartKey = shiftDateKey(todayKey, -89);

  const filteredSessions = params.sessions.filter((s) => {
    if (!rangeStartKey) return true;
    const day = getDateKeyInStudioTz(s.startedAt);
    return day >= rangeStartKey && day <= todayKey;
  });

  const filteredViews = params.pageViews.filter((pv) => {
    if (!rangeStartKey) return true;
    const day = getDateKeyInStudioTz(pv.viewedAt);
    return day >= rangeStartKey && day <= todayKey;
  });

  // Unique / New / Returning visitor counts inside filtered window
  const uniqueVisitorSet = new Set<string>();
  const newVisitorSet = new Set<string>();
  const returningVisitorSet = new Set<string>();

  for (const s of filteredSessions) {
    uniqueVisitorSet.add(s.visitorId);
    if (s.isReturning) {
      returningVisitorSet.add(s.visitorId);
    } else {
      newVisitorSet.add(s.visitorId);
    }
  }
  // If a visitor started as new and returned later within the same window, count them cleanly once:
  for (const vid of returningVisitorSet) {
    newVisitorSet.delete(vid);
  }

  // Daily stats map
  const dailyMap = new Map<
    string,
    { visitors: number; uniqueSet: Set<string>; pageViews: number }
  >();

  const ensureDailyBucket = (day: string) => {
    let bucket = dailyMap.get(day);
    if (!bucket) {
      bucket = { visitors: 0, uniqueSet: new Set<string>(), pageViews: 0 };
      dailyMap.set(day, bucket);
    }
    return bucket;
  };

  if (rangeStartKey) {
    let cursor = rangeStartKey;
    while (cursor <= todayKey) {
      ensureDailyBucket(cursor);
      cursor = shiftDateKey(cursor, 1);
    }
  } else {
    for (let i = 29; i >= 0; i--) {
      ensureDailyBucket(shiftDateKey(todayKey, -i));
    }
  }

  for (const s of filteredSessions) {
    const day = getDateKeyInStudioTz(s.startedAt);
    if (!day) continue;
    const bucket = ensureDailyBucket(day);
    bucket.visitors += 1;
    bucket.uniqueSet.add(s.visitorId);
  }

  for (const pv of filteredViews) {
    const day = getDateKeyInStudioTz(pv.viewedAt);
    if (!day) continue;
    const bucket = ensureDailyBucket(day);
    bucket.pageViews += 1;
  }

  const dailyStats: DailyVisitorPoint[] = Array.from(dailyMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, bucket]) => ({
      date,
      label: formatDayLabel(date),
      visitors: bucket.visitors,
      uniqueVisitors: bucket.uniqueSet.size,
      pageViews: bucket.pageViews,
    }));

  // Monthly stats map (always include up to 6 recent months or filtered active months)
  const monthlyMap = new Map<
    string,
    { visitors: number; uniqueSet: Set<string>; pageViews: number }
  >();

  const ensureMonthBucket = (month: string) => {
    let bucket = monthlyMap.get(month);
    if (!bucket) {
      bucket = { visitors: 0, uniqueSet: new Set<string>(), pageViews: 0 };
      monthlyMap.set(month, bucket);
    }
    return bucket;
  };

  for (const s of filteredSessions) {
    const day = getDateKeyInStudioTz(s.startedAt);
    if (!day) continue;
    const bucket = ensureMonthBucket(day.slice(0, 7));
    bucket.visitors += 1;
    bucket.uniqueSet.add(s.visitorId);
  }

  for (const pv of filteredViews) {
    const day = getDateKeyInStudioTz(pv.viewedAt);
    if (!day) continue;
    const bucket = ensureMonthBucket(day.slice(0, 7));
    bucket.pageViews += 1;
  }

  if (monthlyMap.size === 0) {
    ensureMonthBucket(monthPrefix);
  }

  const monthlyStats: MonthlyVisitorPoint[] = Array.from(monthlyMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, bucket]) => ({
      month,
      label: formatMonthLabel(month),
      visitors: bucket.visitors,
      uniqueVisitors: bucket.uniqueSet.size,
      pageViews: bucket.pageViews,
    }));

  // Most visited pages
  const pageMap = new Map<string, { views: number; uniqueSet: Set<string> }>();
  for (const pv of filteredViews) {
    let bucket = pageMap.get(pv.pagePath);
    if (!bucket) {
      bucket = { views: 0, uniqueSet: new Set<string>() };
      pageMap.set(pv.pagePath, bucket);
    }
    bucket.views += 1;
    bucket.uniqueSet.add(pv.visitorId);
  }

  const topPages: TopPageStat[] = Array.from(pageMap.entries())
    .map(([pagePath, bucket]) => ({
      pagePath,
      views: bucket.views,
      uniqueVisitors: bucket.uniqueSet.size,
    }))
    .sort((a, b) => b.views - a.views || b.uniqueVisitors - a.uniqueVisitors)
    .slice(0, 12);

  // Recent visitor activity (latest 25 filtered views)
  const recentActivity: RecentActivityItem[] = [...filteredViews]
    .sort((a, b) => b.viewedAt.localeCompare(a.viewedAt))
    .slice(0, 25)
    .map((pv) => ({
      id: pv.id,
      visitorTag: formatVisitorTag(pv.visitorId),
      pagePath: pv.pagePath,
      viewedAt: pv.viewedAt,
      isReturning: pv.isReturning,
      deviceType: pv.deviceType,
      referrerHost: pv.referrerHost,
    }));

  return {
    range: params.range,
    storageDriver: params.storageDriver,
    generatedAt: now.toISOString(),
    milestones: {
      todayVisitors,
      todayUniqueVisitors: todaySessionVisitors.size,
      yesterdayVisitors,
      yesterdayUniqueVisitors: yesterdaySessionVisitors.size,
      thisWeekVisitors,
      thisWeekUniqueVisitors: weekSessionVisitors.size,
      thisMonthVisitors,
      thisMonthUniqueVisitors: monthSessionVisitors.size,
    },
    metrics: {
      totalVisitors: filteredSessions.length,
      uniqueVisitors: uniqueVisitorSet.size,
      totalPageViews: filteredViews.length,
      newVisitors: newVisitorSet.size,
      returningVisitors: returningVisitorSet.size,
    },
    dailyStats,
    monthlyStats,
    topPages,
    recentActivity,
  };
}
