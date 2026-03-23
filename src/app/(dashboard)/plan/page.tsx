import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getOrCreateWeeklyPlan } from "@/actions/weekly-plans";
import { getCurrentWeekStart, formatWeekRange } from "@/lib/week";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { PlanCategoryGroup } from "@/components/plan/plan-category-group";
import { PlanPageClient } from "@/components/plan/plan-page-client";
import { PlanSummaryStats } from "@/components/plan/plan-summary-stats";

export default async function PlanPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const weekStart = getCurrentWeekStart();
  const plan = await getOrCreateWeeklyPlan(weekStart);

  const statusVariant = plan.status as "draft" | "locked" | "reconciling" | "reconciled";

  // Group commits by chess category
  const grouped: Record<string, typeof plan.commits> = {};
  for (const commit of plan.commits) {
    const cat = commit.chessCategory;
    if (!grouped[cat]) grouped[cat] = [];
    grouped[cat].push(commit);
  }

  const categoryOrder = ["strategic", "development", "operational"];

  // Compute aggregates for summary stats
  const effortCounts = { S: 0, M: 0, L: 0 };
  plan.commits.forEach((c) => effortCounts[c.effortSize as "S" | "M" | "L"]++);
  const alignmentPercentage = plan.commits.length > 0
    ? Math.round(plan.commits.filter((c) => c.outcome).length / plan.commits.length * 100)
    : 0;

  return (
    <div>
      <PageHeader
        title="Plan Overview"
        subtitle={formatWeekRange(weekStart)}
        badge={<Badge variant={statusVariant}>{plan.status.toUpperCase()}</Badge>}
      >
        <PlanPageClient planId={plan.id} status={plan.status} />
      </PageHeader>

      {plan.commits.length > 0 && (
        <PlanSummaryStats
          totalCommits={plan.commits.length}
          effortCounts={effortCounts}
          alignmentPercentage={alignmentPercentage}
        />
      )}

      {categoryOrder.map((cat) =>
        grouped[cat] ? (
          <PlanCategoryGroup
            key={cat}
            category={cat}
            commits={grouped[cat]}
          />
        ) : null
      )}

      {plan.commits.length === 0 && (
        <p className="text-sm text-text-muted">No commits for this week.</p>
      )}
    </div>
  );
}
