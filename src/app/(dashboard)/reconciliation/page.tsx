import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getOrCreateWeeklyPlan } from "@/actions/weekly-plans";
import { getCurrentWeekStart, formatWeekRange } from "@/lib/week";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { ReconciliationProgress } from "@/components/reconciliation/reconciliation-progress";
import { ReconciliationCard } from "@/components/reconciliation/reconciliation-card";
import { ReconciliationPageClient } from "@/components/reconciliation/reconciliation-page-client";
import { ReconciliationReflection } from "@/components/reconciliation/reconciliation-reflection";
import { cn } from "@/lib/utils";

const categoryOrder = ["strategic", "development", "operational"];
const categoryConfig: Record<string, { label: string; color: string }> = {
  strategic: { label: "Strategic", color: "bg-chess-strategic" },
  operational: { label: "Operational", color: "bg-chess-operational" },
  development: { label: "Development", color: "bg-chess-development" },
};

export default async function ReconciliationPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const weekStart = getCurrentWeekStart();
  const plan = await getOrCreateWeeklyPlan(weekStart);

  const statusVariant = plan.status as "draft" | "locked" | "reconciling" | "reconciled";
  const commits = plan.commits;
  const reviewed = commits.filter((c: { reconciliationStatus: string | null }) => c.reconciliationStatus).length;
  const total = commits.length;

  // Group commits by chess category
  const grouped: Record<string, typeof commits> = {};
  for (const commit of commits) {
    const cat = commit.chessCategory;
    if (!grouped[cat]) grouped[cat] = [];
    grouped[cat].push(commit);
  }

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

      {categoryOrder.map((cat) =>
        grouped[cat] ? (
          <div key={cat} className="mb-6">
            <div className="mb-3 flex items-center gap-2">
              <span className={cn("inline-block h-2.5 w-2.5 rounded-full", categoryConfig[cat].color)} />
              <span className="text-sm font-semibold text-text-primary">{categoryConfig[cat].label}</span>
              <span className="text-xs text-text-muted">{grouped[cat].length} commits</span>
            </div>
            <div className="space-y-3">
              {grouped[cat].map((commit: { id: string; title: string; priority: number; reconciliationStatus: string | null; reconciliationNotes: string | null; carryForward: boolean }) => (
                <ReconciliationCard key={commit.id} commit={commit} />
              ))}
            </div>
          </div>
        ) : null
      )}

      {commits.length === 0 && (
        <p className="text-sm text-text-muted">No commits to reconcile.</p>
      )}

      <ReconciliationReflection
        planId={plan.id}
        initialNotes={plan.reflectionNotes ?? null}
        isReconciling={plan.status === "reconciling"}
      />
    </div>
  );
}
