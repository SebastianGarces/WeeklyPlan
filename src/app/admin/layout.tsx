import { redirect } from "next/navigation";
import { resolveSession } from "@/lib/auth";
import { DashboardShell } from "@/components/layout/dashboard-shell";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await resolveSession();
  if (!session?.user) redirect("/login");
  if ((session.user as { role: string }).role !== "admin") redirect("/commits");

  return (
    <DashboardShell
      userRole={session.user.role}
      userName={session.user.name}
    >
      {children}
    </DashboardShell>
  );
}
