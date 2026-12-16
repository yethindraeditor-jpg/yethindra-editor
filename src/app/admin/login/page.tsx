import { redirect } from "next/navigation";
import { AdminLoginGate } from "@/components/AdminLoginGate";
import {
  getAdminEmail,
  getCurrentVisitor,
  isAdminSession,
} from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  const user = await getCurrentVisitor();

  if (isAdminSession(user)) {
    redirect("/admin");
  }

  if (user && !isAdminSession(user)) {
    redirect("/");
  }

  return <AdminLoginGate adminEmail={getAdminEmail()} />;
}
