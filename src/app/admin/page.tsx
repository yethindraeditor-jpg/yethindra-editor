import { redirect } from "next/navigation";
import { AdminDashboard } from "@/components/AdminDashboard";
import { buildAnalyticsSummary } from "@/lib/analytics";
import { getAnalyticsSummary } from "@/lib/analytics-db";
import { getCurrentVisitor, isAdminSession } from "@/lib/auth";
import { getPortfolioContent } from "@/lib/content-store";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const user = await getCurrentVisitor();

  if (!user) {
    redirect("/admin/login");
  }

  // Regular visitors are strictly blocked from accessing /admin
  if (!isAdminSession(user)) {
    redirect("/");
  }

  const fallbackAnalytics = buildAnalyticsSummary({
    range: "30d",
    storageDriver: process.env.SUPABASE_URL ? "supabase" : "sqlite",
    sessions: [],
    pageViews: [],
  });

  const [content, analytics] = await Promise.all([
    getPortfolioContent(),
    getAnalyticsSummary("30d").catch(() => fallbackAnalytics),
  ]);

  return (
    <AdminDashboard
      admin={user}
      initialContent={content}
      initialAnalytics={analytics}
    />
  );
}
