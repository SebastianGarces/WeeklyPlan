import { resolveSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getWeeklyPlanDetail } from "@/actions/weekly-plans";
import { formatWeekRange, isValidWeekStart } from "@/lib/week";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { WeekDetailCard } from "@/components/history/week-detail-card";

export default async function HistoryDetailPage({
  params,
}: {
  params: Promise<{ weekStart: string }>;
}) {
  const session = await resolveSession();
  if (!session?.user) redirect("/login");

  const { weekStart } = await params;

  if (!isValidWeekStart(weekStart)) {
    redirect("/history");
  }

  const plan = await getWeeklyPlanDetail(weekStart);

  if (!plan) {
    redirect("/history");
  }

  const commits = plan.commits;

  // Compute stats
  const total = commits.length;
  const doneCount = commits.filter((c) => c.reconciliationStatus === "done").length;
  const partialCount = commits.filter((c) => c.reconciliationStatus === "partial").length;
  const notDoneCount = commits.filter((c) => c.reconciliationStatus === "not_done").length;
  const carryCount = commits.filter((c) => c.carryForward).length;

  // Group by chess category
  const grouped: Record<string, typeof commits> = {};
  for (const commit of commits) {
    const cat = commit.chessCategory;
    if (!grouped[cat]) grouped[cat] = [];
    grouped[cat].push(commit);
  }

  const categoryOrder = ["strategic", "development", "operational"];
  const categoryLabels: Record<string, string> = {
    strategic: "Strategic",
    operational: "Operational",
    development: "Development",
  };
  const categoryDots: Record<string, string> = {
    strategic: "bg-chess-strategic",
    operational: "bg-chess-operational",
    development: "bg-chess-development",
  };

  return (
    <div>
      <PageHeader
        title={formatWeekRange(weekStart)}
        subtitle="Completed week review"
        badge={<Badge variant="reconciled">RECONCILED</Badge>}
      />

      {/* Summary stats */}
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

      {/* Commits grouped by category */}
      {categoryOrder.map((cat) => {
        const catCommits = grouped[cat];
        if (!catCommits || catCommits.length === 0) return null;
        return (
          <div key={cat} className="mb-6">
            <div className="mb-3 flex items-center gap-2">
              <span className={`h-3 w-3 rounded-full ${categoryDots[cat]}`} />
              <span className="text-sm font-semibold text-text-primary">
                {categoryLabels[cat]}
              </span>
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
                    outcome: commit.outcome
                      ? {
                          name: commit.outcome.name,
                          definingObjective: {
                            name: commit.outcome.definingObjective.name,
                            rallyCry: {
                              name: commit.outcome.definingObjective.rallyCry.name,
                            },
                          },
                        }
                      : null,
                  }}
                />
              ))}
            </div>
          </div>
        );
      })}

      {/* Reflection notes */}
      {"reflectionNotes" in plan && plan.reflectionNotes && (
        <div className="mt-6 rounded-lg border border-border-default bg-bg-surface p-5">
          <h3 className="mb-2 text-sm font-semibold text-text-primary">
            Weekly Reflection
          </h3>
          <p className="text-sm text-text-secondary">
            {plan.reflectionNotes as string}
          </p>
        </div>
      )}

      {commits.length === 0 && (
        <p className="text-sm text-text-muted">No commits for this week.</p>
      )}
    </div>
  );
}
