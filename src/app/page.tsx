import { PortfolioApp } from "@/components/PortfolioApp";
import { getCurrentVisitor, isAdminSession } from "@/lib/auth";
import { getPortfolioContent } from "@/lib/content-store";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [user, content] = await Promise.all([
    getCurrentVisitor(),
    getPortfolioContent(),
  ]);

  const adminSession = isAdminSession(user) ? user : null;
  return <PortfolioApp visitor={adminSession} content={content} />;
}
