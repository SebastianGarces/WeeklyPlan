import { apiServer } from "@/lib/api/server";
import { getCurrentWeekStart, formatWeekRange, isValidWeekStart } from "@/lib/week";
import { PageHeader } from "@/components/layout/page-header";
import { StatCard } from "@/components/manager/stat-card";
import { WeekNavigator } from "@/components/ui/week-navigator";
import { RcdoDistribution } from "@/components/manager/rcdo-distribution";
import { ChronicCarryForwards } from "@/components/manager/chronic-carry-forwards";
import { ReportPrintStyles } from "@/components/report/report-print-styles";
import { ReportExportButton } from "@/components/report/report-export-button";
import { ReportEmailToggle } from "@/components/report/report-email-toggle";
import { ReportExecutiveSummary } from "@/components/report/report-executive-summary";
import { ReportCommitSection } from "@/components/report/report-commit-section";
import { ProgressBar } from "@/components/ui/progress-bar";
import type { WeeklyTeamReport, ReportSubscription } from "@/lib/api/types";

export default async function WeeklyReportPage({
  searchParams,
}: {
  searchParams: Promise<{ week?: string }>;
}) {
  const { week: weekParam } = await searchParams;

  const currentWeekStart = getCurrentWeekStart();
  const weekStart =
    weekParam && isValidWeekStart(weekParam) ? weekParam : currentWeekStart;

  const data = await apiServer<WeeklyTeamReport>(
    `/api/manager/report?weekStart=${weekStart}`
  );

  let subscribed = false;
  try {
    const sub = await apiServer<ReportSubscription>("/api/reports/subscriptions");
    subscribed = sub?.subscribed ?? false;
  } catch {
    // Subscription endpoint not available — default to unsubscribed
  }

  const weekRange = formatWeekRange(weekStart);

  return (
    <div>
      <ReportPrintStyles />

      <PageHeader
        title="Weekly Team Report"
        subtitle={`${weekRange} \u00b7 ${data.members.length} direct reports`}
      >
        <div className="flex items-center gap-3" data-print-hide>
          <ReportEmailToggle initialSubscribed={subscribed} />
          <ReportExportButton />
        </div>
      </PageHeader>

      <WeekNavigator
        weekStart={weekStart}
        currentWeekStart={currentWeekStart}
        basePath="/manager/report"
      />

      {/* KPI Stats */}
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

      <div className="mb-8 grid grid-cols-2 gap-4">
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
      </div>

      {/* Executive Summary (AI) */}
      <ReportExecutiveSummary weekStart={weekStart} />

      {/* Focus Distribution */}
      <div className="report-section mb-8">
        <h2 className="mb-4 text-base font-semibold text-text-primary">
          Focus Distribution
        </h2>
        <div className="rounded-lg border border-border-default bg-bg-primary p-5">
          <div className="space-y-4">
            <FocusBar
              label="Strategic"
              count={data.focusDistribution.strategic.count}
              percentage={data.focusDistribution.strategic.percentage}
              color="bg-chess-strategic"
              textColor="text-chess-strategic"
            />
            <FocusBar
              label="Operational"
              count={data.focusDistribution.operational.count}
              percentage={data.focusDistribution.operational.percentage}
              color="bg-chess-operational"
              textColor="text-chess-operational"
            />
            <FocusBar
              label="Development"
              count={data.focusDistribution.development.count}
              percentage={data.focusDistribution.development.percentage}
              color="bg-chess-development"
              textColor="text-chess-development"
            />
          </div>
        </div>
      </div>

      {/* RCDO Distribution */}
      <RcdoDistribution distribution={data.rcdoDistribution} />

      {/* Commits by Member / RCDO */}
      <ReportCommitSection members={data.members} />

      {/* Chronic Carry Forwards */}
      <ChronicCarryForwards items={data.chronicCarryForwards || []} />
    </div>
  );
}

function FocusBar({
  label,
  count,
  percentage,
  color,
  textColor,
}: {
  label: string;
  count: number;
  percentage: number;
  color: string;
  textColor: string;
}) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <span className={`text-sm font-medium ${textColor}`}>{label}</span>
        <span className="text-xs text-text-secondary">
          {count} commits &middot; {percentage}%
        </span>
      </div>
      <ProgressBar value={percentage} color={color} />
    </div>
  );
}
