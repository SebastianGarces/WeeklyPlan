import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { getTeamMemberDetail } from "@/actions/manager";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { MemberHistory } from "@/components/manager/member-history";
import { ArrowLeft } from "lucide-react";

interface Params {
  params: Promise<{ userId: string }>;
}

export default async function TeamMemberDetailPage({ params }: Params) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const { userId } = await params;
  const data = await getTeamMemberDetail(userId);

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

      {/* Current Week Commits */}
      <h2 className="mb-4 text-base font-semibold text-text-primary">Current Week Commits</h2>
      {data.currentWeek && data.currentWeek.commits.length > 0 ? (
        <div className="mb-8 space-y-2">
          {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
          {data.currentWeek.commits.map((commit: any) => (
            <div
              key={commit.id}
              className="flex items-center justify-between rounded-lg border border-border-default bg-bg-primary px-5 py-3"
            >
              <div className="flex items-center gap-3">
                <Badge variant="priority">P{commit.priority}</Badge>
                <span className="text-sm font-medium text-text-primary">{commit.title}</span>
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

      {/* Reconciliation History */}
      <h2 className="mb-4 text-base font-semibold text-text-primary">Reconciliation History</h2>
      <MemberHistory history={data.history.slice(1)} />
    </div>
  );
}
