import { apiServer } from "@/lib/api/server";
import { getCurrentWeekStart, formatWeekRange } from "@/lib/week";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { ReconciliationPageClient } from "@/components/reconciliation/reconciliation-page-client";
import type { WeeklyPlan } from "@/lib/api/types";

export default async function ReconciliationPage() {
  const weekStart = getCurrentWeekStart();
  const plan = await apiServer<WeeklyPlan>(
    `/api/plans/current?weekStart=${weekStart}`,
    { method: "POST" }
  );

  const statusVariant = plan.status as
    | "draft"
    | "locked"
    | "reconciling"
    | "reconciled";
  const commits = plan.commits;

  return (
    <div>
      <PageHeader
        title="Reconciliation"
        subtitle={`${formatWeekRange(weekStart)} · Review your planned vs. actual work`}
        badge={
          <Badge variant={statusVariant}>{plan.status.toUpperCase()}</Badge>
        }
      />

      <ReconciliationPageClient
        planId={plan.id}
        status={plan.status}
        commits={commits}
        isReconciling={plan.status === "reconciling"}
        reflectionNotes={plan.reflectionNotes}
      />
    </div>
  );
}
