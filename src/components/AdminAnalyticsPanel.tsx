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
  if (type === "mobile") return <Smartphone className="h-3.5 w-3.5 text-[#B7838F]" />;
  if (type === "tablet") return <Tablet className="h-3.5 w-3.5 text-[#B7838F]" />;
  return <Monitor className="h-3.5 w-3.5 text-[#C9B9B0]" />;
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
      <div className="flex flex-col gap-4 rounded-xl border border-white/10 bg-[#32131E] p-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="font-[family-name:var(--font-space-grotesk)] text-xl font-bold text-white">
              Website Analytics
            </h2>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#250D16] px-3 py-1 text-[11px] font-medium text-[#F4EEE7]">
              <Database className="h-3 w-3 text-[#B7838F]" />
              {DRIVER_LABELS[summary.storageDriver]}
            </span>
          </div>
          <p className="mt-1 text-xs text-[#C9B9B0]">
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
                  ? "bg-[#B7838F] text-[#250D16]"
                  : "border border-white/12 bg-[#250D16] text-[#C9B9B0] hover:border-[#B7838F]/50 hover:text-white"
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
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#250D16] px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.1em] text-[#F4EEE7] transition hover:border-[#B7838F] hover:text-white disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-rose-500/45 bg-[#32131E] px-4 py-3 text-sm text-rose-300"
        >
          {error}
        </div>
      )}

      {/* Primary KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-white/10 bg-[#32131E] p-5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C9B9B0]">
              Total Visitors
            </span>
            <Users className="h-4 w-4 text-[#B7838F]" />
          </div>
          <p className="mt-3 font-[family-name:var(--font-space-grotesk)] text-3xl font-bold text-white">
            {metrics.totalVisitors.toLocaleString()}
          </p>
          <p className="mt-1 text-xs text-[#C9B9B0]">
            Visit sessions in selected period
          </p>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#32131E] p-5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C9B9B0]">
              Unique Visitors
            </span>
            <UserCheck className="h-4 w-4 text-[#B7838F]" />
          </div>
          <p className="mt-3 font-[family-name:var(--font-space-grotesk)] text-3xl font-bold text-white">
            {metrics.uniqueVisitors.toLocaleString()}
          </p>
          <p className="mt-1 text-xs text-[#C9B9B0]">
            Distinct anonymous browsers
          </p>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#32131E] p-5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C9B9B0]">
              Today&apos;s Visitors
            </span>
            <Calendar className="h-4 w-4 text-[#B7838F]" />
          </div>
          <p className="mt-3 font-[family-name:var(--font-space-grotesk)] text-3xl font-bold text-white">
            {milestones.todayVisitors.toLocaleString()}
          </p>
          <p className="mt-1 text-xs text-[#C9B9B0]">
            {milestones.todayUniqueVisitors.toLocaleString()} unique today
          </p>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#32131E] p-5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C9B9B0]">
              Total Page Views
            </span>
            <Eye className="h-4 w-4 text-[#B7838F]" />
          </div>
          <p className="mt-3 font-[family-name:var(--font-space-grotesk)] text-3xl font-bold text-white">
            {metrics.totalPageViews.toLocaleString()}
          </p>
          <p className="mt-1 text-xs text-[#C9B9B0]">
            Deduplicated views in period
          </p>
        </div>
      </div>

      {/* Period Summary Strip: Yesterday / This Week / This Month + New vs Returning */}
      <div className="grid gap-4 lg:grid-cols-12">
        <div className="grid gap-4 sm:grid-cols-3 lg:col-span-7">
          <div className="rounded-xl border border-white/10 bg-[#32131E] p-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C9B9B0]">
              Yesterday&apos;s Visitors
            </p>
            <p className="mt-2 font-[family-name:var(--font-space-grotesk)] text-2xl font-bold text-white">
              {milestones.yesterdayVisitors.toLocaleString()}
            </p>
            <p className="mt-1 text-xs text-[#C9B9B0]">
              {milestones.yesterdayUniqueVisitors.toLocaleString()} unique
            </p>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#32131E] p-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C9B9B0]">
              This Week&apos;s Visitors
            </p>
            <p className="mt-2 font-[family-name:var(--font-space-grotesk)] text-2xl font-bold text-white">
              {milestones.thisWeekVisitors.toLocaleString()}
            </p>
            <p className="mt-1 text-xs text-[#C9B9B0]">
              {milestones.thisWeekUniqueVisitors.toLocaleString()} unique
            </p>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#32131E] p-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C9B9B0]">
              This Month&apos;s Visitors
            </p>
            <p className="mt-2 font-[family-name:var(--font-space-grotesk)] text-2xl font-bold text-white">
              {milestones.thisMonthVisitors.toLocaleString()}
            </p>
            <p className="mt-1 text-xs text-[#C9B9B0]">
              {milestones.thisMonthUniqueVisitors.toLocaleString()} unique
            </p>
          </div>
        </div>

        {/* New vs Returning Visitors */}
        <div className="rounded-xl border border-white/10 bg-[#32131E] p-5 lg:col-span-5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C9B9B0]">
              New vs Returning Visitors
            </span>
            <UserPlus className="h-4 w-4 text-[#B7838F]" />
          </div>

          <div className="mt-4 flex items-center justify-between text-xs">
            <span className="font-medium text-white">
              New:{" "}
              <strong className="text-[#B7838F]">
                {metrics.newVisitors.toLocaleString()}
              </strong>{" "}
              <span className="text-[#C9B9B0]">({newPct}%)</span>
            </span>
            <span className="font-medium text-white">
              Returning:{" "}
              <strong className="text-[#F4EEE7]">
                {metrics.returningVisitors.toLocaleString()}
              </strong>{" "}
              <span className="text-[#C9B9B0]">({returningPct}%)</span>
            </span>
          </div>

          <div className="mt-3 flex h-2.5 w-full overflow-hidden rounded-full bg-[#250D16]">
            <div
              className="h-full bg-[#B7838F] transition-all duration-300"
              style={{ width: `${totalClassified > 0 ? newPct : 0}%` }}
            />
            <div
              className="h-full bg-[#F4EEE7]/65 transition-all duration-300"
              style={{ width: `${totalClassified > 0 ? returningPct : 0}%` }}
            />
          </div>
          <p className="mt-2.5 text-[11px] text-[#C9B9B0]">
            Measured across anonymous first-party visitor sessions.
          </p>
        </div>
      </div>

      {/* Daily Visitors Graph + Monthly Visitors Graph */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Daily Chart */}
        <div className="rounded-xl border border-white/10 bg-[#32131E] p-6 lg:col-span-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="flex items-center gap-2 font-[family-name:var(--font-space-grotesk)] text-base font-bold text-white">
                <TrendingUp className="h-4 w-4 text-[#B7838F]" />
                Daily Visitors
              </h3>
              <p className="mt-0.5 text-xs text-[#C9B9B0]">
                Blue = visits, subtle outline = page views per day
              </p>
            </div>
            {hoveredDay && (
              <span className="rounded-md border border-white/10 bg-[#250D16] px-2.5 py-1 text-[11px] text-[#F4EEE7]">
                {hoveredDay}
              </span>
            )}
          </div>

          {dailyStats.length === 0 ? (
            <p className="rounded-lg border border-white/10 bg-[#250D16] p-6 text-center text-xs text-[#C9B9B0]">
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
                          className="w-2/5 max-w-[14px] rounded-t bg-[#B7838F] transition-all duration-200 group-hover:bg-[#D6A6B0]"
                          style={{ height: `${visitHeight}px` }}
                        />
                        <div
                          className="w-2/5 max-w-[14px] rounded-t bg-white/20 transition-all duration-200 group-hover:bg-white/40"
                          style={{ height: `${pvHeight}px` }}
                        />
                      </div>
                      <span className="hidden text-[9px] text-[#C9B9B0] sm:block">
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
        <div className="rounded-xl border border-white/10 bg-[#32131E] p-6 lg:col-span-5">
          <div className="mb-4">
            <h3 className="flex items-center gap-2 font-[family-name:var(--font-space-grotesk)] text-base font-bold text-white">
              <BarChart3 className="h-4 w-4 text-[#B7838F]" />
              Monthly Visitors
            </h3>
            <p className="mt-0.5 text-xs text-[#C9B9B0]">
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
                    <span className="text-[#C9B9B0]">
                      {m.visitors} visits · {m.uniqueVisitors} unique ·{" "}
                      {m.pageViews} views
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#250D16]">
                    <div
                      className="h-full rounded-full bg-[#B7838F] transition-all duration-300"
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
        <div className="rounded-xl border border-white/10 bg-[#32131E] p-6 lg:col-span-5">
          <h3 className="flex items-center gap-2 font-[family-name:var(--font-space-grotesk)] text-base font-bold text-white">
            <Globe className="h-4 w-4 text-[#B7838F]" />
            Most Visited Pages
          </h3>
          <p className="mt-0.5 mb-4 text-xs text-[#C9B9B0]">
            Ranked by page views in selected period
          </p>

          {topPages.length === 0 ? (
            <p className="rounded-lg border border-white/10 bg-[#250D16] p-6 text-center text-xs text-[#C9B9B0]">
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
                      <span className="shrink-0 text-[#C9B9B0]">
                        {page.views} views ({page.uniqueVisitors} unique)
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#250D16]">
                      <div
                        className="h-full rounded-full bg-[#B7838F]"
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
        <div className="rounded-xl border border-white/10 bg-[#32131E] p-6 lg:col-span-7">
          <h3 className="flex items-center gap-2 font-[family-name:var(--font-space-grotesk)] text-base font-bold text-white">
            <Activity className="h-4 w-4 text-[#B7838F]" />
            Recent Visitor Activity
          </h3>
          <p className="mt-0.5 mb-4 text-xs text-[#C9B9B0]">
            Latest anonymous page views (no personal data stored)
          </p>

          {recentActivity.length === 0 ? (
            <p className="rounded-lg border border-white/10 bg-[#250D16] p-6 text-center text-xs text-[#C9B9B0]">
              No recent activity recorded yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/10 text-[10px] uppercase tracking-[0.12em] text-[#C9B9B0]">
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
                      <td className="py-2.5 pr-3 font-mono text-[#F4EEE7]">
                        <span className="inline-flex items-center gap-1.5">
                          <DeviceIcon type={item.deviceType} />
                          {item.visitorTag}
                        </span>
                      </td>
                      <td className="py-2.5 pr-3">
                        <span
                          className={`inline-block rounded px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] ${
                            item.isReturning
                              ? "bg-white/10 text-[#F4EEE7]"
                              : "bg-[#B7838F]/20 text-[#B7838F]"
                          }`}
                        >
                          {item.isReturning ? "Returning" : "New"}
                        </span>
                      </td>
                      <td className="max-w-[180px] truncate py-2.5 pr-3 font-mono text-white">
                        {item.pagePath}
                      </td>
                      <td className="py-2.5 pr-3 text-[#C9B9B0]">
                        {item.referrerHost || "Direct"}
                      </td>
                      <td className="whitespace-nowrap py-2.5 text-[#C9B9B0]">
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
