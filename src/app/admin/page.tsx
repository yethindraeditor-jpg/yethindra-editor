import { redirect } from "next/navigation";
import { AdminDashboard } from "@/components/AdminDashboard";
import { getCurrentVisitor, isAdminSession } from "@/lib/auth";
import { getPortfolioContent } from "@/lib/content-store";
import { listVisitors } from "@/lib/db";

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

  const [content, visitors] = await Promise.all([
    getPortfolioContent(),
    listVisitors().catch(() => []),
  ]);

  return (
    <AdminDashboard
      admin={user}
      initialContent={content}
      initialVisitors={visitors}
    />
  );
}
