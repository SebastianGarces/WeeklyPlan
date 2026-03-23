import { redirect } from "next/navigation";
import { resolveSession } from "@/lib/auth";
import { DashboardShell } from "@/components/layout/dashboard-shell";

export default async function ManagerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await resolveSession();
  if (!session?.user) redirect("/login");
  const role = session.user.role;
  if (role !== "manager" && role !== "admin") redirect("/commits");

  // In remote mode, host provides the outer shell
  if (process.env.INTEGRATION_MODE === "remote") {
    return <>{children}</>;
  }

  return (
    <DashboardShell
      userRole={session.user.role}
      userName={session.user.name}
    >
      {children}
    </DashboardShell>
  );
}
