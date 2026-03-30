import { apiServer } from "@/lib/api/server";
import { getCurrentWeekStart, formatWeekRange, isValidWeekStart } from "@/lib/week";
import { CommitsPageClient } from "@/components/commits/commits-page-client";
import type { WeeklyPlan, RcdoHierarchy } from "@/lib/api/types";
import type { CommitData } from "@/components/commits/commit-card";

export default async function CommitsPage({
  searchParams,
}: {
  searchParams: Promise<{ week?: string }>;
}) {
  const { week: weekParam } = await searchParams;

  const currentWeekStart = getCurrentWeekStart();
  const weekStart =
    weekParam && isValidWeekStart(weekParam) ? weekParam : currentWeekStart;
  const isCurrentWeek = weekStart === currentWeekStart;

  const [plan, rcdoHierarchy] = await Promise.all([
    isCurrentWeek
      ? apiServer<WeeklyPlan>(`/api/plans/current?weekStart=${weekStart}`, { method: "POST" })
      : apiServer<WeeklyPlan | null>(`/api/plans?weekStart=${weekStart}`),
    apiServer<RcdoHierarchy[]>("/api/rcdo"),
  ]);

  const statusVariant = plan
    ? (plan.status as "draft" | "locked" | "reconciling" | "reconciled")
    : "draft";

  return (
    <CommitsPageClient
      plan={plan ? { id: plan.id, status: plan.status, commits: plan.commits as unknown as CommitData[] } : { id: "", status: "draft", commits: [] }}
      weekRange={formatWeekRange(weekStart)}
      statusVariant={statusVariant}
      weekStart={weekStart}
      currentWeekStart={currentWeekStart}
      rcdoHierarchy={rcdoHierarchy}
    />
  );
}
