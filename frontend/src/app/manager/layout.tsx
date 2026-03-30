import { redirect } from "next/navigation";
import { getAuthFromCookie } from "@/lib/auth/helpers";
import { DashboardShell } from "@/components/layout/dashboard-shell";

export default async function ManagerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const auth = await getAuthFromCookie();
  if (!auth) redirect("/login");
  if (auth.user.role !== "manager" && auth.user.role !== "admin") redirect("/commits");

  return (
    <DashboardShell userRole={auth.user.role} userName={auth.user.name}>
      {children}
    </DashboardShell>
  );
}
