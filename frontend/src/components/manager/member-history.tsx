"use client";

import { Badge } from "@/components/ui/badge";
import { ProgressBar } from "@/components/ui/progress-bar";
import { formatWeekRange } from "@/lib/week";

interface HistoryEntry {
  id: string;
  weekStartDate: string;
  status: string;
  commitCount: number;
  completionPercentage: number;
  alignmentPercentage: number;
  carryForwardCount: number;
  summary: string;
}

interface MemberHistoryProps {
  history: HistoryEntry[];
}

export function MemberHistory({ history }: MemberHistoryProps) {
  if (history.length === 0) {
    return <p className="text-sm text-text-muted">No reconciliation history.</p>;
  }

  return (
    <div className="space-y-3">
      {history.map((entry) => {
        const statusVariant = (entry.status as "draft" | "locked" | "reconciling" | "reconciled");

        return (
          <div
            key={entry.id}
            className="flex items-center justify-between rounded-lg border border-border-default bg-bg-primary p-5"
          >
            <div>
              <div className="flex items-center gap-3">
                <span className="text-sm font-semibold text-text-primary">
                  {formatWeekRange(entry.weekStartDate)}
                </span>
              </div>
              <p className="mt-1 text-xs text-text-secondary">{entry.summary}</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="w-24">
                <ProgressBar
                  value={entry.completionPercentage}
                  color={
                    entry.completionPercentage === 100
                      ? "bg-status-reconciled"
                      : "bg-accent-primary"
                  }
                />
              </div>
              <span className="text-sm font-medium text-text-primary">
                {entry.completionPercentage}%
              </span>
              <Badge variant={statusVariant}>{entry.status.toUpperCase()}</Badge>
            </div>
          </div>
        );
      })}
    </div>
  );
}
