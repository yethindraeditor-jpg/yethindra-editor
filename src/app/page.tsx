import { PortfolioApp } from "@/components/PortfolioApp";
import { WelcomeAuthGate } from "@/components/WelcomeAuthGate";
import { getCurrentVisitor } from "@/lib/auth";
import { getPortfolioContent } from "@/lib/content-store";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const visitor = await getCurrentVisitor();

  if (!visitor) {
    return <WelcomeAuthGate />;
  }

  const content = await getPortfolioContent();
  return <PortfolioApp visitor={visitor} content={content} />;
}
