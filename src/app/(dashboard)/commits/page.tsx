import type { Metadata } from "next";
import { resolveSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getOrCreateWeeklyPlan, getWeeklyPlan } from "@/actions/weekly-plans";
import { getRcdoHierarchy } from "@/actions/rcdo";
import { getCurrentWeekStart, formatWeekRange, isValidWeekStart } from "@/lib/week";
import { CommitsPageClient } from "@/components/commits/commits-page-client";

export const metadata: Metadata = { title: "Weekly Commits" };

export default async function CommitsPage({
  searchParams,
}: {
  searchParams: Promise<{ week?: string }>;
}) {
  const session = await resolveSession();
  if (!session?.user) redirect("/login");

  const params = await searchParams;
  const currentWeekStart = getCurrentWeekStart();
  const weekStart =
    params.week && isValidWeekStart(params.week)
      ? params.week
      : currentWeekStart;

  const isCurrentWeek = weekStart === currentWeekStart;

  // Auto-create for current week, read-only for other weeks
  const [plan, rcdoHierarchy] = await Promise.all([
    isCurrentWeek
      ? getOrCreateWeeklyPlan(weekStart)
      : getWeeklyPlan(weekStart),
    getRcdoHierarchy(),
  ]);

  const statusVariant = plan
    ? (plan.status as "draft" | "locked" | "reconciling" | "reconciled")
    : "draft";

  return (
    <CommitsPageClient
      plan={
        plan || {
          id: "",
          status: "draft",
          commits: [],
        }
      }
      weekRange={formatWeekRange(weekStart)}
      statusVariant={statusVariant}
      weekStart={weekStart}
      currentWeekStart={currentWeekStart}
      rcdoHierarchy={rcdoHierarchy}
    />
  );
}
