import { resolveSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { getTeamMemberDetail } from "@/actions/manager";
import { getPlanComments } from "@/actions/comments";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { MemberHistory } from "@/components/manager/member-history";
import { PlanComments } from "@/components/manager/plan-comments";
import { PerformanceAnalytics } from "@/components/manager/performance-analytics";
import { FocusDistribution } from "@/components/manager/focus-distribution";
import { ArrowLeft } from "lucide-react";

interface Params {
  params: Promise<{ userId: string }>;
}

export default async function TeamMemberDetailPage({ params }: Params) {
  const session = await resolveSession();
  if (!session?.user) redirect("/login");

  const currentUserId = (session.user as { id: string }).id;
  const { userId } = await params;
  const data = await getTeamMemberDetail(userId);

  // Fetch comments for current week plan
  const planComments = data.currentWeek
    ? await getPlanComments(data.currentWeek.id)
    : [];

  const categoryLabels: Record<string, string> = {
    strategic: "Strategic",
    operational: "Operational",
    development: "Development",
  };

  return (
    <div>
      <Link
        href="/manager"
        className="mb-6 inline-flex items-center gap-1 text-sm text-accent-primary hover:underline"
      >
        <ArrowLeft size={14} />
        Back to Team Dashboard
      </Link>

      {/* Member Profile */}
      <div className="mb-8 flex items-center gap-4">
        <Avatar name={data.user.name} size="lg" />
        <div>
          <h1 className="text-xl font-bold text-text-primary">{data.user.name}</h1>
          <p className="text-sm text-text-secondary">
            {data.user.role === "member" ? "Team Member" : "Manager"}
            {data.currentWeek && (
              <> · {data.currentWeek.commits.length} commits this week · {data.currentWeek.status.charAt(0).toUpperCase() + data.currentWeek.status.slice(1)}</>
            )}
          </p>
        </div>
      </div>

      {/* Performance Analytics */}
      <PerformanceAnalytics
        avgCompletion={data.performanceAnalytics.avgCompletion}
        avgAlignment={data.performanceAnalytics.avgAlignment}
        currentCompletion={data.performanceAnalytics.currentCompletion}
        currentAlignment={data.performanceAnalytics.currentAlignment}
      />

      {/* Focus Distribution */}
      <FocusDistribution distribution={data.focusDistribution} />

      {/* Current Week Commits */}
      <h2 className="mb-4 text-base font-semibold text-text-primary">Current Week Commits</h2>
      {data.currentWeek && data.currentWeek.commits.length > 0 ? (
        <div className="mb-8 space-y-2">
          {data.currentWeek.commits.map((commit) => (
            <div
              key={commit.id}
              className="flex items-center justify-between rounded-lg border border-border-default bg-bg-primary px-5 py-3"
            >
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-3">
                  <Badge variant="priority">P{commit.priority}</Badge>
                  <span className="text-sm font-medium text-text-primary">{commit.title}</span>
                </div>
                {commit.outcome?.definingObjective?.rallyCry && (
                  <span className="ml-9 text-xs text-text-muted">
                    {commit.outcome.definingObjective.rallyCry.name} &rsaquo; {commit.outcome.definingObjective.name} &rsaquo; {commit.outcome.name}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                {commit.reconciliationStatus && (
                  <Badge
                    variant={
                      commit.reconciliationStatus === "done"
                        ? "reconciled"
                        : commit.reconciliationStatus === "partial"
                        ? "draft"
                        : "carry"
                    }
                  >
                    {commit.reconciliationStatus === "done" ? "Done" : commit.reconciliationStatus === "partial" ? "Partial" : "Not Done"}
                  </Badge>
                )}
                <Badge variant="effort">{commit.effortSize}</Badge>
                <Badge variant={commit.chessCategory}>
                  {categoryLabels[commit.chessCategory] || commit.chessCategory}
                </Badge>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="mb-8 text-sm text-text-muted">No commits this week.</p>
      )}

      {/* Manager Feedback */}
      {data.currentWeek && (
        <>
          <h2 className="mb-4 text-base font-semibold text-text-primary">Manager Feedback</h2>
          <div className="mb-8">
            <PlanComments
              weeklyPlanId={data.currentWeek.id}
              comments={planComments}
              currentUserId={currentUserId}
              canComment={true}
            />
          </div>
        </>
      )}

      {/* Reconciliation History */}
      <h2 className="mb-4 text-base font-semibold text-text-primary">Reconciliation History</h2>
      <MemberHistory history={data.history.slice(1)} />
    </div>
  );
}
