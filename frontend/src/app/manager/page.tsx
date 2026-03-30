import { apiServer } from "@/lib/api/server";
import { getCurrentWeekStart, formatWeekRange } from "@/lib/week";
import { PageHeader } from "@/components/layout/page-header";
import { StatCard } from "@/components/manager/stat-card";
import { TeamTable } from "@/components/manager/team-table";
import { RcdoDistribution } from "@/components/manager/rcdo-distribution";
import { ChronicCarryForwards } from "@/components/manager/chronic-carry-forwards";
import { AiInsightsTrigger } from "@/components/manager/ai-insights-trigger";

export default async function ManagerDashboardPage() {
  const weekStart = getCurrentWeekStart();
  const data = await apiServer<Record<string, any>>(
    `/api/manager/dashboard?weekStart=${weekStart}`
  );

  return (
    <div>
      <PageHeader
        title="Team Dashboard"
        subtitle={`${formatWeekRange(weekStart)} · ${data.members.length} direct reports`}
      />

      <div className="mb-8 grid grid-cols-4 gap-4">
        <StatCard label="Total Commits" value={String(data.totalCommits)} trend={data.trends.totalCommits} />
        <StatCard label="RCDO Aligned" value={`${data.rcdoAlignedPercentage}%`} color="text-status-reconciled" trend={data.trends.rcdoAligned} trendSuffix="%" />
        <StatCard label="Completed" value={`${data.completedPercentage}%`} color="text-accent-primary" trend={data.trends.completed} trendSuffix="%" />
        <StatCard label="Carry Forwards" value={String(data.carryForwardCount)} color="text-status-carry" trend={data.trends.carryForward} />
      </div>

      <div className="mb-8 grid grid-cols-3 gap-4">
        <StatCard label="Capacity Points" value={String(data.capacityPoints)} color="text-accent-primary" />
        <StatCard label="Pending Reviews" value={String(data.pendingReviewCount)} color="text-status-locked" />
        <div />
      </div>

      <AiInsightsTrigger weekStart={weekStart} />

      <ChronicCarryForwards items={data.chronicCarryForwards || []} />
      <RcdoDistribution distribution={data.rcdoDistribution} />
      <TeamTable members={data.members} />
    </div>
  );
}
