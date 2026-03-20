import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getTeamDashboard } from "@/actions/manager";
import { getCurrentWeekStart, formatWeekRange } from "@/lib/week";
import { PageHeader } from "@/components/layout/page-header";
import { StatCard } from "@/components/manager/stat-card";
import { TeamTable } from "@/components/manager/team-table";

export default async function ManagerDashboardPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const weekStart = getCurrentWeekStart();
  const data = await getTeamDashboard(weekStart);

  return (
    <div>
      <PageHeader
        title="Team Dashboard"
        subtitle={`${formatWeekRange(weekStart)} · ${data.members.length} direct reports`}
      />

      <div className="mb-8 grid grid-cols-4 gap-4">
        <StatCard label="Total Commits" value={String(data.totalCommits)} />
        <StatCard
          label="RCDO Aligned"
          value={`${data.rcdoAlignedPercentage}%`}
          color="text-status-reconciled"
        />
        <StatCard
          label="Completed"
          value={`${data.completedPercentage}%`}
          color="text-accent-primary"
        />
        <StatCard
          label="Carry Forwards"
          value={String(data.carryForwardCount)}
          color="text-status-carry"
        />
      </div>

      <TeamTable members={data.members} />
    </div>
  );
}
