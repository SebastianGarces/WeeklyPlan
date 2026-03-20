import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { DashboardShell } from "@/components/layout/dashboard-shell";

export default async function ManagerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if ((session.user as { role: string }).role !== "manager") redirect("/commits");

  return (
    <DashboardShell
      userRole={session.user.role}
      userName={session.user.name}
    >
      {children}
    </DashboardShell>
  );
}
