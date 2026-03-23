import type { Metadata } from "next";
import { resolveSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getTeamDashboard } from "@/actions/manager";
import { getCurrentWeekStart, formatWeekRange } from "@/lib/week";
import { PageHeader } from "@/components/layout/page-header";
import { StatCard } from "@/components/manager/stat-card";
import { TeamTable } from "@/components/manager/team-table";
import { RcdoDistribution } from "@/components/manager/rcdo-distribution";

export const metadata: Metadata = { title: "Team Dashboard" };

export default async function ManagerDashboardPage() {
  const session = await resolveSession();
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
        <StatCard
          label="Total Commits"
          value={String(data.totalCommits)}
          trend={data.trends.totalCommits}
        />
        <StatCard
          label="RCDO Aligned"
          value={`${data.rcdoAlignedPercentage}%`}
          color="text-status-reconciled"
          trend={data.trends.rcdoAligned}
          trendSuffix="%"
        />
        <StatCard
          label="Completed"
          value={`${data.completedPercentage}%`}
          color="text-accent-primary"
          trend={data.trends.completed}
          trendSuffix="%"
        />
        <StatCard
          label="Carry Forwards"
          value={String(data.carryForwardCount)}
          color="text-status-carry"
          trend={data.trends.carryForward}
        />
      </div>

      <div className="mb-8 grid grid-cols-3 gap-4">
        <StatCard
          label="Capacity Points"
          value={String(data.capacityPoints)}
          color="text-accent-primary"
        />
        <StatCard
          label="Pending Reviews"
          value={String(data.pendingReviewCount)}
          color="text-status-locked"
        />
        <div />
      </div>

      <RcdoDistribution distribution={data.rcdoDistribution} />

      <TeamTable members={data.members} />
    </div>
  );
}
