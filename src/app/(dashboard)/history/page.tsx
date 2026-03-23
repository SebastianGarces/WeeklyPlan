import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getUserWeeklyPlans } from "@/actions/weekly-plans";
import { getCurrentWeekStart } from "@/lib/week";
import { PageHeader } from "@/components/layout/page-header";
import { HistoryStatsBar } from "@/components/history/history-stats-bar";
import { HistoryWeekList } from "@/components/history/history-week-list";

export default async function HistoryPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const plans = await getUserWeeklyPlans();
  const currentWeek = getCurrentWeekStart();

  const reconciledPlans = plans.filter((p) => p.status === "reconciled");
  const totalCommits = plans.reduce((sum, p) => sum + p.commitCount, 0);
  const avgCompletion =
    reconciledPlans.length > 0
      ? Math.round(
          reconciledPlans.reduce((sum, p) => sum + p.completionPercentage, 0) /
            reconciledPlans.length
        )
      : 0;

  // Streak: count consecutive reconciled weeks with >= 80% completion from the start of the list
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
      <PageHeader
        title="Week History"
        subtitle="Review your past weekly plans and completion trends"
      />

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
          <HistoryWeekList weeks={plans} currentWeek={currentWeek} />
        </>
      )}
    </div>
  );
}
