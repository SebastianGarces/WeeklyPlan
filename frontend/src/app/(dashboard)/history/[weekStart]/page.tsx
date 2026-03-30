import { notFound } from "next/navigation";
import { apiServer } from "@/lib/api/server";
import { formatWeekRange, isValidWeekStart } from "@/lib/week";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { WeekDetailCard } from "@/components/history/week-detail-card";
import { ReconciliationReflection } from "@/components/reconciliation/reconciliation-reflection";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import type { WeeklyPlan } from "@/lib/api/types";

export default async function HistoryDetailPage({
  params,
}: {
  params: Promise<{ weekStart: string }>;
}) {
  const { weekStart } = await params;

  if (!isValidWeekStart(weekStart)) notFound();

  const plan = await apiServer<WeeklyPlan | null>(
    `/api/plans/detail?weekStart=${weekStart}`
  );
  if (!plan) notFound();

  const commits = plan.commits;
  const total = commits.length;
  const doneCount = commits.filter((c) => c.reconciliationStatus === "done").length;
  const partialCount = commits.filter((c) => c.reconciliationStatus === "partial").length;
  const notDoneCount = commits.filter((c) => c.reconciliationStatus === "not_done").length;
  const carryCount = commits.filter((c) => c.carryForward).length;

  const grouped: Record<string, typeof commits> = {};
  for (const commit of commits) {
    const cat = commit.chessCategory;
    if (!grouped[cat]) grouped[cat] = [];
    grouped[cat].push(commit);
  }

  const categoryOrder = ["strategic", "development", "operational"];
  const categoryLabels: Record<string, string> = { strategic: "Strategic", operational: "Operational", development: "Development" };
  const categoryDots: Record<string, string> = { strategic: "bg-chess-strategic", operational: "bg-chess-operational", development: "bg-chess-development" };

  return (
    <div>
      <Breadcrumb items={[
        { label: "Week History", href: "/history" },
        { label: formatWeekRange(weekStart) },
      ]} />
      <PageHeader
        title={formatWeekRange(weekStart)}
        subtitle="Completed week review"
        badge={<Badge variant="reconciled">RECONCILED</Badge>}
      />

      <div className="mb-6 flex flex-wrap gap-4">
        <div className="rounded-lg border border-border-default bg-bg-surface px-4 py-3">
          <p className="text-xs text-text-muted">Total</p>
          <p className="text-lg font-bold text-text-primary">{total}</p>
        </div>
        <div className="rounded-lg border border-border-default bg-status-reconciled-bg px-4 py-3">
          <p className="text-xs text-text-muted">Done</p>
          <p className="text-lg font-bold text-status-reconciled">{doneCount}</p>
        </div>
        <div className="rounded-lg border border-border-default bg-status-draft-bg px-4 py-3">
          <p className="text-xs text-text-muted">Partial</p>
          <p className="text-lg font-bold text-status-draft">{partialCount}</p>
        </div>
        <div className="rounded-lg border border-border-default bg-status-carry-bg px-4 py-3">
          <p className="text-xs text-text-muted">Not Done</p>
          <p className="text-lg font-bold text-status-carry">{notDoneCount}</p>
        </div>
        {carryCount > 0 && (
          <div className="rounded-lg border border-border-default bg-status-carry-bg px-4 py-3">
            <p className="text-xs text-text-muted">Carried Forward</p>
            <p className="text-lg font-bold text-status-carry">{carryCount}</p>
          </div>
        )}
      </div>

      {categoryOrder.map((cat) => {
        const catCommits = grouped[cat];
        if (!catCommits || catCommits.length === 0) return null;
        return (
          <div key={cat} className="mb-6">
            <div className="mb-3 flex items-center gap-2">
              <span className={`h-3 w-3 rounded-full ${categoryDots[cat]}`} />
              <span className="text-sm font-semibold text-text-primary">{categoryLabels[cat]}</span>
              <span className="text-sm text-text-muted">({catCommits.length})</span>
            </div>
            <div className="space-y-3">
              {catCommits.map((commit) => (
                <WeekDetailCard
                  key={commit.id}
                  commit={{
                    id: commit.id,
                    title: commit.title,
                    description: commit.description,
                    chessCategory: commit.chessCategory,
                    effortSize: commit.effortSize,
                    priority: commit.priority,
                    reconciliationStatus: commit.reconciliationStatus,
                    reconciliationNotes: commit.reconciliationNotes,
                    carryForward: commit.carryForward,
                    carriedForwardFromId: commit.carriedForwardFromId,
                    outcome: commit.outcome ? {
                      name: commit.outcome.name,
                      definingObjective: {
                        name: commit.outcome.definingObjective?.name || "",
                        rallyCry: { name: commit.outcome.definingObjective?.rallyCry?.name || "" },
                      },
                    } : null,
                  }}
                />
              ))}
            </div>
          </div>
        );
      })}

      <ReconciliationReflection
        planId={plan.id}
        initialNotes={plan.reflectionNotes ?? null}
        isReconciling={false}
      />

      {commits.length === 0 && (
        <p className="text-sm text-text-muted">No commits for this week.</p>
      )}
    </div>
  );
}
