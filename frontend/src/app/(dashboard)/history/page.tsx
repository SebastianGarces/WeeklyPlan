import { apiServer } from "@/lib/api/server";
import { getCurrentWeekStart } from "@/lib/week";
import { PageHeader } from "@/components/layout/page-header";
import { HistoryStatsBar } from "@/components/history/history-stats-bar";
import { HistoryPageClient } from "@/components/history/history-page-client";
import type { PlanSummary } from "@/lib/api/types";

export default async function HistoryPage() {
  const plans = await apiServer<PlanSummary[]>("/api/plans/history");
  const currentWeek = getCurrentWeekStart();

  const reconciledPlans = plans.filter((p) => p.status === "reconciled");
  const totalCommits = plans.reduce((sum, p) => sum + p.commitCount, 0);
  const avgCompletion =
    reconciledPlans.length > 0
      ? Math.round(reconciledPlans.reduce((sum, p) => sum + p.completionPercentage, 0) / reconciledPlans.length)
      : 0;

  let streak = 0;
  for (const p of plans) {
    if (p.status === "reconciled" && p.completionPercentage >= 80) {
      streak++;
    } else {
      break;
    }
  }

  return (
    <div>
      <PageHeader title="Week History" subtitle="Review your past weekly plans and completion trends" />

      {plans.length === 0 ? (
        <p className="text-sm text-text-muted">No weekly plans yet.</p>
      ) : (
        <>
          <HistoryStatsBar
            totalWeeks={plans.length}
            avgCompletion={avgCompletion}
            totalCommits={totalCommits}
            streak={streak}
          />
          <HistoryPageClient weeks={plans} currentWeek={currentWeek} />
        </>
      )}
    </div>
  );
}
