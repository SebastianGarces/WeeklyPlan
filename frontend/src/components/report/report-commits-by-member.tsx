"use client";

import { useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ProgressBar } from "@/components/ui/progress-bar";
import type { ReportMember, ReportMemberCommit } from "@/lib/api/types";

interface ReportCommitsByMemberProps {
  members: ReportMember[];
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

function rcdoPath(commit: ReportMemberCommit): string | null {
  if (!commit.outcome) return null;
  const parts: string[] = [];
  if (commit.outcome.definingObjective?.rallyCry) {
    parts.push(commit.outcome.definingObjective.rallyCry.name);
  }
  if (commit.outcome.definingObjective) {
    parts.push(commit.outcome.definingObjective.name);
  }
  parts.push(commit.outcome.name);
  return parts.join(" > ");
}

function statusVariant(status: string) {
  switch (status.toLowerCase()) {
    case "locked":
      return "locked" as const;
    case "reconciling":
      return "reconciling" as const;
    case "reconciled":
      return "reconciled" as const;
    default:
      return "draft" as const;
  }
}

export function ReportCommitsByMember({ members }: ReportCommitsByMemberProps) {
  const [expandedMembers, setExpandedMembers] = useState<Set<string>>(
    new Set(members.map((m) => m.userId))
  );

  function toggleMember(userId: string) {
    setExpandedMembers((prev) => {
      const next = new Set(prev);
      if (next.has(userId)) {
        next.delete(userId);
      } else {
        next.add(userId);
      }
      return next;
    });
  }

  return (
    <div className="space-y-4">
      {members.map((member) => {
        const isExpanded = expandedMembers.has(member.userId);

        return (
          <div
            key={member.userId}
            className="rounded-lg border border-border-default bg-bg-primary"
          >
            <button
              onClick={() => toggleMember(member.userId)}
              className="flex w-full items-center gap-3 px-5 py-4 text-left transition-colors hover:bg-bg-surface"
            >
              {isExpanded ? (
                <ChevronDown size={16} className="shrink-0 text-text-muted" />
              ) : (
                <ChevronRight size={16} className="shrink-0 text-text-muted" />
              )}

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-text-primary">
                    {member.name}
                  </span>
                  <Badge variant="effort">{member.role}</Badge>
                  <Badge variant={statusVariant(member.status)}>
                    {member.status}
                  </Badge>
                </div>
                <div className="mt-1.5 flex items-center gap-4">
                  <span className="text-xs text-text-secondary">
                    {member.commitCount} commits
                  </span>
                  <span className="text-xs text-text-secondary">
                    {member.alignmentPercentage}% aligned
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-text-secondary">
                      {member.completionPercentage}% complete
                    </span>
                    <ProgressBar
                      value={member.completionPercentage}
                      className="w-20"
                    />
                  </div>
                </div>
              </div>
            </button>

            {isExpanded && member.commits.length > 0 && (
              <div className="border-t border-border-default">
                {member.commits.map((commit) => (
                  <div
                    key={commit.id}
                    className="flex items-start gap-3 border-b border-border-default/50 px-5 py-3 last:border-b-0"
                  >
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded text-xs font-semibold text-accent-primary bg-accent-primary-light">
                      {commit.priority}
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-text-primary">
                          {commit.title}
                        </span>
                        {commit.carryForward && (
                          <Badge variant="carry">CF x{commit.carryForwardCount}</Badge>
                        )}
                      </div>

                      {rcdoPath(commit) && (
                        <p className="mt-0.5 text-xs text-text-muted">
                          {rcdoPath(commit)}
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
            )}

            {isExpanded && member.commits.length === 0 && (
              <div className="border-t border-border-default px-5 py-4">
                <p className="text-sm text-text-muted">No commits this week</p>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
