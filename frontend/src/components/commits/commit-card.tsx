"use client";

import { Badge } from "@/components/ui/badge";
import { CarriedForwardBadge } from "@/components/ui/carried-forward-badge";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface CommitOutcome {
  id: string;
  name: string;
  definingObjective: {
    id: string;
    name: string;
    rallyCry: {
      id: string;
      name: string;
    };
  };
}

export interface CommitData {
  id: string;
  title: string;
  description: string | null;
  chessCategory: "strategic" | "operational" | "development";
  priority: number;
  effortSize: "S" | "M" | "L";
  reconciliationStatus: string | null;
  reconciliationNotes: string | null;
  carryForward: boolean;
  carryForwardCount?: number;
  carriedForwardFromId: string | null;
  outcome: CommitOutcome | null;
  carriedForwardFrom?: {
    reconciliationNotes?: string | null;
    weeklyPlanSummary?: { weekStartDate: string } | null;
  } | null;
}

interface CommitCardProps {
  commit: CommitData;
  isDraft: boolean;
  onEdit: (commit: CommitData) => void;
}

const categoryLabels: Record<string, string> = {
  strategic: "Strategic",
  operational: "Operational",
  development: "Development",
};

export function CommitCard({ commit, isDraft, onEdit }: CommitCardProps) {
  return (
    <div
      className={cn(
        "rounded-lg border border-border-default bg-bg-primary p-5 transition-colors",
        isDraft && "cursor-pointer hover:border-border-strong"
      )}
      onClick={() => isDraft && onEdit(commit)}
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <Badge variant="priority">P{commit.priority}</Badge>
          <h3 className="text-sm font-semibold text-text-primary">{commit.title}</h3>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant={commit.chessCategory}>{categoryLabels[commit.chessCategory]}</Badge>
          <Badge variant="effort">{commit.effortSize}</Badge>
        </div>
      </div>

      {commit.carriedForwardFrom && (
        <div className="mt-2">
          {commit.carriedForwardFrom.weeklyPlanSummary && (
            <CarriedForwardBadge
              sourceWeekStart={commit.carriedForwardFrom.weeklyPlanSummary.weekStartDate}
              count={commit.carryForwardCount}
            />
          )}
          {commit.carriedForwardFrom.reconciliationNotes && (
            <p className="mt-1 text-xs text-text-muted italic">
              &ldquo;{commit.carriedForwardFrom.reconciliationNotes}&rdquo;
            </p>
          )}
        </div>
      )}

      {commit.outcome && (
        <div className="mt-2 flex items-center gap-1 text-xs text-text-muted">
          <span>{commit.outcome.definingObjective.rallyCry.name}</span>
          <ChevronRight size={12} />
          <span>{commit.outcome.definingObjective.name}</span>
          <ChevronRight size={12} />
          <span className="text-accent-primary">{commit.outcome.name}</span>
        </div>
      )}

      {commit.description && (
        <p className="mt-2 text-sm text-text-secondary line-clamp-2">
          {commit.description}
        </p>
      )}
    </div>
  );
}
