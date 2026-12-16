"use client";

import { useState } from "react";
import {
  Activity,
  BarChart3,
  Calendar,
  Clock,
  Database,
  Eye,
  Globe,
  Monitor,
  RefreshCw,
  Smartphone,
  Tablet,
  TrendingUp,
  UserCheck,
  UserPlus,
  Users,
} from "lucide-react";
import type {
  AnalyticsDashboardSummary,
  AnalyticsRange,
} from "@/lib/analytics";

interface AdminAnalyticsPanelProps {
  initialSummary: AnalyticsDashboardSummary;
}

const RANGE_OPTIONS: Array<{ value: AnalyticsRange; label: string }> = [
  { value: "today", label: "Today" },
  { value: "7d", label: "Last 7 Days" },
  { value: "30d", label: "Last 30 Days" },
  { value: "90d", label: "Last 90 Days" },
  { value: "all", label: "All Time" },
];

const DRIVER_LABELS: Record<AnalyticsDashboardSummary["storageDriver"], string> = {
  supabase: "Supabase PostgreSQL",
  turso: "Turso libSQL",
  sqlite: "Local SQLite",
};

function DeviceIcon({ type }: { type: "desktop" | "mobile" | "tablet" }) {
  if (type === "mobile") return <Smartphone className="h-3.5 w-3.5 text-[#477BFF]" />;
  if (type === "tablet") return <Tablet className="h-3.5 w-3.5 text-[#477BFF]" />;
  return <Monitor className="h-3.5 w-3.5 text-[#A1A1AA]" />;
}

export function AdminAnalyticsPanel({
  initialSummary,
}: AdminAnalyticsPanelProps) {
  const [summary, setSummary] =
    useState<AnalyticsDashboardSummary>(initialSummary);
  const [selectedRange, setSelectedRange] = useState<AnalyticsRange>(
    initialSummary.range
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [hoveredDay, setHoveredDay] = useState<string | null>(null);

  const fetchRange = async (range: AnalyticsRange) => {
    setSelectedRange(range);
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/admin/analytics?range=${range}`, {
        cache: "no-store",
      });
      const data = (await res.json().catch(() => null)) as {
        ok?: boolean;
        summary?: AnalyticsDashboardSummary;
        error?: string;
      } | null;

      if (!res.ok || !data?.ok || !data.summary) {
        setError(data?.error || "Unable to load website analytics.");
        return;
      }
      setSummary(data.summary);
    } catch {
      setError("Network error while refreshing website analytics.");
    } finally {
      setLoading(false);
    }
  };

  const { milestones, metrics, dailyStats, monthlyStats, topPages, recentActivity } =
    summary;

  const totalClassified = metrics.newVisitors + metrics.returningVisitors;
  const newPct =
    totalClassified > 0
      ? Math.round((metrics.newVisitors / totalClassified) * 100)
      : 0;
  const returningPct = totalClassified > 0 ? 100 - newPct : 0;

  const maxDailyVisitors = Math.max(
    1,
    ...dailyStats.map((d) => Math.max(d.visitors, d.pageViews))
  );
  const maxMonthlyVisitors = Math.max(
    1,
    ...monthlyStats.map((m) => Math.max(m.visitors, m.pageViews))
  );
  const maxPageViews = Math.max(1, ...topPages.map((p) => p.views));

  return (
    <div className="space-y-6">
      {/* Header + Date Filters */}
      <div className="flex flex-col gap-4 rounded-xl border border-white/10 bg-[#121216] p-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="font-[family-name:var(--font-space-grotesk)] text-xl font-bold text-white">
              Website Analytics
            </h2>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#080808] px-3 py-1 text-[11px] font-medium text-[#C5C7CE]">
              <Database className="h-3 w-3 text-[#477BFF]" />
              {DRIVER_LABELS[summary.storageDriver]}
            </span>
          </div>
          <p className="mt-1 text-xs text-[#A1A1AA]">
            Real visitor sessions, unique browsers, page views, and activity over
            time (bot-filtered, refresh-deduplicated).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {RANGE_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              disabled={loading}
              onClick={() => void fetchRange(option.value)}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.1em] transition ${
                selectedRange === option.value
                  ? "bg-[#477BFF] text-white"
                  : "border border-white/12 bg-[#080808] text-[#A1A1AA] hover:border-[#477BFF]/50 hover:text-white"
              }`}
            >
              {option.label}
            </button>
          ))}

          <button
            type="button"
            disabled={loading}
            onClick={() => void fetchRange(selectedRange)}
            aria-label="Refresh analytics"
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#080808] px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.1em] text-[#C5C7CE] transition hover:border-[#477BFF] hover:text-white disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-rose-500/45 bg-[#121216] px-4 py-3 text-sm text-rose-300"
        >
          {error}
        </div>
      )}

      {/* Primary KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-white/10 bg-[#121216] p-5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A1A1AA]">
              Total Visitors
            </span>
            <Users className="h-4 w-4 text-[#477BFF]" />
          </div>
          <p className="mt-3 font-[family-name:var(--font-space-grotesk)] text-3xl font-bold text-white">
            {metrics.totalVisitors.toLocaleString()}
          </p>
          <p className="mt-1 text-xs text-[#A1A1AA]">
            Visit sessions in selected period
          </p>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#121216] p-5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A1A1AA]">
              Unique Visitors
            </span>
            <UserCheck className="h-4 w-4 text-[#477BFF]" />
          </div>
          <p className="mt-3 font-[family-name:var(--font-space-grotesk)] text-3xl font-bold text-white">
            {metrics.uniqueVisitors.toLocaleString()}
          </p>
          <p className="mt-1 text-xs text-[#A1A1AA]">
            Distinct anonymous browsers
          </p>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#121216] p-5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A1A1AA]">
              Today&apos;s Visitors
            </span>
            <Calendar className="h-4 w-4 text-[#477BFF]" />
          </div>
          <p className="mt-3 font-[family-name:var(--font-space-grotesk)] text-3xl font-bold text-white">
            {milestones.todayVisitors.toLocaleString()}
          </p>
          <p className="mt-1 text-xs text-[#A1A1AA]">
            {milestones.todayUniqueVisitors.toLocaleString()} unique today
          </p>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#121216] p-5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A1A1AA]">
              Total Page Views
            </span>
            <Eye className="h-4 w-4 text-[#477BFF]" />
          </div>
          <p className="mt-3 font-[family-name:var(--font-space-grotesk)] text-3xl font-bold text-white">
            {metrics.totalPageViews.toLocaleString()}
          </p>
          <p className="mt-1 text-xs text-[#A1A1AA]">
            Deduplicated views in period
          </p>
        </div>
      </div>

      {/* Period Summary Strip: Yesterday / This Week / This Month + New vs Returning */}
      <div className="grid gap-4 lg:grid-cols-12">
        <div className="grid gap-4 sm:grid-cols-3 lg:col-span-7">
          <div className="rounded-xl border border-white/10 bg-[#121216] p-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A1A1AA]">
              Yesterday&apos;s Visitors
            </p>
            <p className="mt-2 font-[family-name:var(--font-space-grotesk)] text-2xl font-bold text-white">
              {milestones.yesterdayVisitors.toLocaleString()}
            </p>
            <p className="mt-1 text-xs text-[#A1A1AA]">
              {milestones.yesterdayUniqueVisitors.toLocaleString()} unique
            </p>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#121216] p-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A1A1AA]">
              This Week&apos;s Visitors
            </p>
            <p className="mt-2 font-[family-name:var(--font-space-grotesk)] text-2xl font-bold text-white">
              {milestones.thisWeekVisitors.toLocaleString()}
            </p>
            <p className="mt-1 text-xs text-[#A1A1AA]">
              {milestones.thisWeekUniqueVisitors.toLocaleString()} unique
            </p>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#121216] p-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A1A1AA]">
              This Month&apos;s Visitors
            </p>
            <p className="mt-2 font-[family-name:var(--font-space-grotesk)] text-2xl font-bold text-white">
              {milestones.thisMonthVisitors.toLocaleString()}
            </p>
            <p className="mt-1 text-xs text-[#A1A1AA]">
              {milestones.thisMonthUniqueVisitors.toLocaleString()} unique
            </p>
          </div>
        </div>

        {/* New vs Returning Visitors */}
        <div className="rounded-xl border border-white/10 bg-[#121216] p-5 lg:col-span-5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A1A1AA]">
              New vs Returning Visitors
            </span>
            <UserPlus className="h-4 w-4 text-[#477BFF]" />
          </div>

          <div className="mt-4 flex items-center justify-between text-xs">
            <span className="font-medium text-white">
              New:{" "}
              <strong className="text-[#477BFF]">
                {metrics.newVisitors.toLocaleString()}
              </strong>{" "}
              <span className="text-[#A1A1AA]">({newPct}%)</span>
            </span>
            <span className="font-medium text-white">
              Returning:{" "}
              <strong className="text-[#C5C7CE]">
                {metrics.returningVisitors.toLocaleString()}
              </strong>{" "}
              <span className="text-[#A1A1AA]">({returningPct}%)</span>
            </span>
          </div>

          <div className="mt-3 flex h-2.5 w-full overflow-hidden rounded-full bg-[#080808]">
            <div
              className="h-full bg-[#477BFF] transition-all duration-300"
              style={{ width: `${totalClassified > 0 ? newPct : 0}%` }}
            />
            <div
              className="h-full bg-[#C5C7CE]/65 transition-all duration-300"
              style={{ width: `${totalClassified > 0 ? returningPct : 0}%` }}
            />
          </div>
          <p className="mt-2.5 text-[11px] text-[#A1A1AA]">
            Measured across anonymous first-party visitor sessions.
          </p>
        </div>
      </div>

      {/* Daily Visitors Graph + Monthly Visitors Graph */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Daily Chart */}
        <div className="rounded-xl border border-white/10 bg-[#121216] p-6 lg:col-span-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="flex items-center gap-2 font-[family-name:var(--font-space-grotesk)] text-base font-bold text-white">
                <TrendingUp className="h-4 w-4 text-[#477BFF]" />
                Daily Visitors
              </h3>
              <p className="mt-0.5 text-xs text-[#A1A1AA]">
                Blue = visits, subtle outline = page views per day
              </p>
            </div>
            {hoveredDay && (
              <span className="rounded-md border border-white/10 bg-[#080808] px-2.5 py-1 text-[11px] text-[#C5C7CE]">
                {hoveredDay}
              </span>
            )}
          </div>

          {dailyStats.length === 0 ? (
            <p className="rounded-lg border border-white/10 bg-[#080808] p-6 text-center text-xs text-[#A1A1AA]">
              No daily visitor records yet for this date filter.
            </p>
          ) : (
            <div className="overflow-x-auto pb-2">
              <div
                className="flex h-48 min-w-[360px] items-end gap-1.5 border-b border-white/10 pt-4"
                role="img"
                aria-label="Daily visitors bar chart"
              >
                {dailyStats.map((day) => {
                  const visitHeight = Math.max(
                    day.visitors > 0 ? 8 : 2,
                    Math.round((day.visitors / maxDailyVisitors) * 145)
                  );
                  const pvHeight = Math.max(
                    day.pageViews > 0 ? 8 : 2,
                    Math.round((day.pageViews / maxDailyVisitors) * 145)
                  );
                  const summaryLabel = `${day.label}: ${day.visitors} visits (${day.uniqueVisitors} unique), ${day.pageViews} views`;
                  return (
                    <div
                      key={day.date}
                      onMouseEnter={() => setHoveredDay(summaryLabel)}
                      onMouseLeave={() => setHoveredDay(null)}
                      title={summaryLabel}
                      className="group flex flex-1 flex-col items-center justify-end gap-1"
                    >
                      <div className="flex w-full items-end justify-center gap-0.5">
                        <div
                          className="w-2/5 max-w-[14px] rounded-t bg-[#477BFF] transition-all duration-200 group-hover:bg-[#6A94FF]"
                          style={{ height: `${visitHeight}px` }}
                        />
                        <div
                          className="w-2/5 max-w-[14px] rounded-t bg-white/20 transition-all duration-200 group-hover:bg-white/40"
                          style={{ height: `${pvHeight}px` }}
                        />
                      </div>
                      <span className="hidden text-[9px] text-[#A1A1AA] sm:block">
                        {dailyStats.length <= 14 ||
                        dailyStats.indexOf(day) %
                          Math.ceil(dailyStats.length / 8) ===
                          0
                          ? day.label
                          : ""}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Monthly Chart */}
        <div className="rounded-xl border border-white/10 bg-[#121216] p-6 lg:col-span-5">
          <div className="mb-4">
            <h3 className="flex items-center gap-2 font-[family-name:var(--font-space-grotesk)] text-base font-bold text-white">
              <BarChart3 className="h-4 w-4 text-[#477BFF]" />
              Monthly Visitors
            </h3>
            <p className="mt-0.5 text-xs text-[#A1A1AA]">
              Aggregated monthly visits, unique browsers, and page views
            </p>
          </div>

          <div className="space-y-3.5">
            {monthlyStats.map((m) => {
              const barPct = Math.max(
                m.visitors > 0 ? 6 : 0,
                Math.round((m.visitors / maxMonthlyVisitors) * 100)
              );
              return (
                <div key={m.month} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-white">{m.label}</span>
                    <span className="text-[#A1A1AA]">
                      {m.visitors} visits · {m.uniqueVisitors} unique ·{" "}
                      {m.pageViews} views
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#080808]">
                    <div
                      className="h-full rounded-full bg-[#477BFF] transition-all duration-300"
                      style={{ width: `${barPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Most Visited Pages & Recent Activity */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Top Pages */}
        <div className="rounded-xl border border-white/10 bg-[#121216] p-6 lg:col-span-5">
          <h3 className="flex items-center gap-2 font-[family-name:var(--font-space-grotesk)] text-base font-bold text-white">
            <Globe className="h-4 w-4 text-[#477BFF]" />
            Most Visited Pages
          </h3>
          <p className="mt-0.5 mb-4 text-xs text-[#A1A1AA]">
            Ranked by page views in selected period
          </p>

          {topPages.length === 0 ? (
            <p className="rounded-lg border border-white/10 bg-[#080808] p-6 text-center text-xs text-[#A1A1AA]">
              No page views recorded yet.
            </p>
          ) : (
            <div className="space-y-3">
              {topPages.map((page) => {
                const widthPct = Math.max(
                  6,
                  Math.round((page.views / maxPageViews) * 100)
                );
                return (
                  <div key={page.pagePath} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="truncate font-mono text-white">
                        {page.pagePath}
                      </span>
                      <span className="shrink-0 text-[#A1A1AA]">
                        {page.views} views ({page.uniqueVisitors} unique)
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#080808]">
                      <div
                        className="h-full rounded-full bg-[#477BFF]"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Recent Visitor Activity */}
        <div className="rounded-xl border border-white/10 bg-[#121216] p-6 lg:col-span-7">
          <h3 className="flex items-center gap-2 font-[family-name:var(--font-space-grotesk)] text-base font-bold text-white">
            <Activity className="h-4 w-4 text-[#477BFF]" />
            Recent Visitor Activity
          </h3>
          <p className="mt-0.5 mb-4 text-xs text-[#A1A1AA]">
            Latest anonymous page views (no personal data stored)
          </p>

          {recentActivity.length === 0 ? (
            <p className="rounded-lg border border-white/10 bg-[#080808] p-6 text-center text-xs text-[#A1A1AA]">
              No recent activity recorded yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/10 text-[10px] uppercase tracking-[0.12em] text-[#A1A1AA]">
                    <th className="py-2.5 pr-3">Visitor</th>
                    <th className="py-2.5 pr-3">Type</th>
                    <th className="py-2.5 pr-3">Page</th>
                    <th className="py-2.5 pr-3">Source</th>
                    <th className="py-2.5">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {recentActivity.map((item) => (
                    <tr key={item.id}>
                      <td className="py-2.5 pr-3 font-mono text-[#C5C7CE]">
                        <span className="inline-flex items-center gap-1.5">
                          <DeviceIcon type={item.deviceType} />
                          {item.visitorTag}
                        </span>
                      </td>
                      <td className="py-2.5 pr-3">
                        <span
                          className={`inline-block rounded px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] ${
                            item.isReturning
                              ? "bg-white/10 text-[#C5C7CE]"
                              : "bg-[#477BFF]/20 text-[#477BFF]"
                          }`}
                        >
                          {item.isReturning ? "Returning" : "New"}
                        </span>
                      </td>
                      <td className="max-w-[180px] truncate py-2.5 pr-3 font-mono text-white">
                        {item.pagePath}
                      </td>
                      <td className="py-2.5 pr-3 text-[#A1A1AA]">
                        {item.referrerHost || "Direct"}
                      </td>
                      <td className="whitespace-nowrap py-2.5 text-[#A1A1AA]">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {new Date(item.viewedAt).toLocaleString()}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
