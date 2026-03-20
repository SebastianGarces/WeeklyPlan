import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getOrCreateWeeklyPlan } from "@/actions/weekly-plans";
import { getCurrentWeekStart, formatWeekRange } from "@/lib/week";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { ReconciliationProgress } from "@/components/reconciliation/reconciliation-progress";
import { ReconciliationCard } from "@/components/reconciliation/reconciliation-card";
import { ReconciliationPageClient } from "@/components/reconciliation/reconciliation-page-client";

export default async function ReconciliationPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const weekStart = getCurrentWeekStart();
  const plan = await getOrCreateWeeklyPlan(weekStart);

  const statusVariant = plan.status as "draft" | "locked" | "reconciling" | "reconciled";
  const reviewed = plan.commits.filter((c: { reconciliationStatus: string | null }) => c.reconciliationStatus).length;
  const total = plan.commits.length;

  return (
    <div>
      <PageHeader
        title="Reconciliation"
        subtitle={`${formatWeekRange(weekStart)} · Review your planned vs. actual work`}
        badge={<Badge variant={statusVariant}>{plan.status.toUpperCase()}</Badge>}
      >
        <ReconciliationPageClient
          planId={plan.id}
          status={plan.status}
          allReconciled={reviewed === total && total > 0}
        />
      </PageHeader>

      <ReconciliationProgress reviewed={reviewed} total={total} />

      <div className="space-y-3">
        {plan.commits.map((commit: { id: string; title: string; priority: number; reconciliationStatus: string | null; reconciliationNotes: string | null; carryForward: boolean }) => (
          <ReconciliationCard key={commit.id} commit={commit} />
        ))}
      </div>

      {plan.commits.length === 0 && (
        <p className="text-sm text-text-muted">No commits to reconcile.</p>
      )}
    </div>
  );
}
