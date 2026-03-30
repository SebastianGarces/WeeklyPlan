"use client";

import { Badge } from "@/components/ui/badge";
import type { ReportMember, ReportMemberCommit } from "@/lib/api/types";

interface ReportCommitsByRcdoProps {
  members: ReportMember[];
}

interface GroupedCommit {
  commit: ReportMemberCommit;
  memberName: string;
}

interface RcdoGroup {
  name: string;
  commits: GroupedCommit[];
}

function chessCategoryVariant(category: string) {
  switch (category.toLowerCase()) {
    case "strategic":
      return "strategic" as const;
    case "operational":
      return "operational" as const;
    case "development":
      return "development" as const;
    default:
      return "effort" as const;
  }
}

function reconciliationVariant(status: string | null) {
  switch (status?.toLowerCase()) {
    case "completed":
    case "reconciled":
      return "reconciled" as const;
    case "partial":
    case "reconciling":
      return "reconciling" as const;
    case "carry_forward":
    case "carry":
      return "carry" as const;
    default:
      return "draft" as const;
  }
}

function reconciliationLabel(status: string | null) {
  if (!status) return "Pending";
  switch (status.toLowerCase()) {
    case "completed":
      return "Completed";
    case "partial":
      return "Partial";
    case "carry_forward":
      return "Carry Forward";
    case "not_started":
      return "Not Started";
    default:
      return status.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  }
}

export function ReportCommitsByRcdo({ members }: ReportCommitsByRcdoProps) {
  // Group all commits by Rally Cry
  const groups = new Map<string, GroupedCommit[]>();
  const unaligned: GroupedCommit[] = [];

  for (const member of members) {
    for (const commit of member.commits) {
      const rcName = commit.outcome?.definingObjective?.rallyCry?.name;
      if (rcName) {
        if (!groups.has(rcName)) {
          groups.set(rcName, []);
        }
        groups.get(rcName)!.push({ commit, memberName: member.name });
      } else {
        unaligned.push({ commit, memberName: member.name });
      }
    }
  }

  const rcdoGroups: RcdoGroup[] = Array.from(groups.entries()).map(
    ([name, commits]) => ({ name, commits })
  );

  return (
    <div className="space-y-4">
      {rcdoGroups.map((group) => (
        <div
          key={group.name}
          className="rounded-lg border border-border-default bg-bg-primary"
        >
          <div className="flex items-center justify-between px-5 py-4">
            <h4 className="text-sm font-semibold text-text-primary">
              {group.name}
            </h4>
            <span className="text-xs font-medium text-text-secondary">
              {group.commits.length} commits
            </span>
          </div>

          <div className="border-t border-border-default">
            {group.commits.map(({ commit, memberName }) => (
              <div
                key={commit.id}
                className="flex items-start gap-3 border-b border-border-default/50 px-5 py-3 last:border-b-0"
              >
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded text-xs font-semibold text-accent-primary bg-accent-primary-light">
                  {commit.priority}
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-text-muted">
                      {memberName}
                    </span>
                    <span className="text-text-muted">&middot;</span>
                    <span className="text-sm font-medium text-text-primary">
                      {commit.title}
                    </span>
                    {commit.carryForward && (
                      <Badge variant="carry">CF x{commit.carryForwardCount}</Badge>
                    )}
                  </div>
                  {commit.outcome && (
                    <p className="mt-0.5 text-xs text-text-muted">
                      {commit.outcome.definingObjective?.name && (
                        <>{commit.outcome.definingObjective.name} &gt; </>
                      )}
                      {commit.outcome.name}
                    </p>
                  )}
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <Badge variant={chessCategoryVariant(commit.chessCategory)}>
                    {commit.chessCategory}
                  </Badge>
                  <Badge variant="effort">{commit.effortSize}</Badge>
                  {commit.reconciliationStatus && (
                    <Badge variant={reconciliationVariant(commit.reconciliationStatus)}>
                      {reconciliationLabel(commit.reconciliationStatus)}
                    </Badge>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}

      {unaligned.length > 0 && (
        <div className="rounded-lg border border-status-carry/30 bg-status-carry-bg/30">
          <div className="flex items-center justify-between px-5 py-4">
            <h4 className="text-sm font-semibold text-status-carry">
              Unaligned
            </h4>
            <span className="text-xs font-medium text-text-secondary">
              {unaligned.length} commits
            </span>
          </div>

          <div className="border-t border-status-carry/20">
            {unaligned.map(({ commit, memberName }) => (
              <div
                key={commit.id}
                className="flex items-start gap-3 border-b border-status-carry/10 px-5 py-3 last:border-b-0"
              >
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded text-xs font-semibold text-accent-primary bg-accent-primary-light">
                  {commit.priority}
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-text-muted">
                      {memberName}
                    </span>
                    <span className="text-text-muted">&middot;</span>
                    <span className="text-sm font-medium text-text-primary">
                      {commit.title}
                    </span>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <Badge variant={chessCategoryVariant(commit.chessCategory)}>
                    {commit.chessCategory}
                  </Badge>
                  <Badge variant="effort">{commit.effortSize}</Badge>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
