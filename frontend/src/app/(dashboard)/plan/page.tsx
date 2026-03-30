import { apiServer } from "@/lib/api/server";
import { getCurrentWeekStart, formatWeekRange } from "@/lib/week";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { PlanCategoryGroup } from "@/components/plan/plan-category-group";
import { PlanPageClient } from "@/components/plan/plan-page-client";
import { PlanSummaryStats } from "@/components/plan/plan-summary-stats";
import type { WeeklyPlan } from "@/lib/api/types";

export default async function PlanPage() {
  const weekStart = getCurrentWeekStart();
  const plan = await apiServer<WeeklyPlan>(
    `/api/plans/current?weekStart=${weekStart}`,
    { method: "POST" }
  );

  const statusVariant = plan.status as "draft" | "locked" | "reconciling" | "reconciled";

  const commits = plan.commits as any[];
  const grouped: Record<string, any[]> = {};
  for (const commit of commits) {
    const cat = commit.chessCategory;
    if (!grouped[cat]) grouped[cat] = [];
    grouped[cat].push(commit);
  }

  const categoryOrder = ["strategic", "development", "operational"];

  const effortCounts = { S: 0, M: 0, L: 0 };
  commits.forEach((c: any) => effortCounts[c.effortSize as "S" | "M" | "L"]++);
  const alignmentPercentage = commits.length > 0
    ? Math.round(commits.filter((c: any) => c.outcome).length / commits.length * 100)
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

      {commits.length > 0 && (
        <PlanSummaryStats
          totalCommits={commits.length}
          effortCounts={effortCounts}
          alignmentPercentage={alignmentPercentage}
        />
      )}

      {categoryOrder.map((cat) =>
        grouped[cat] ? (
          <PlanCategoryGroup key={cat} category={cat} commits={grouped[cat]} />
        ) : null
      )}

      {commits.length === 0 && (
        <p className="text-sm text-text-muted">No commits for this week.</p>
      )}
    </div>
  );
}
