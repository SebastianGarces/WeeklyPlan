import { Badge } from "@/components/ui/badge";
import { ChevronRight, MessageSquare } from "lucide-react";
import { cn } from "@/lib/utils";

interface WeekDetailCardCommit {
  id: string;
  title: string;
  description?: string | null;
  chessCategory: string;
  effortSize: string;
  priority: number;
  reconciliationStatus: string | null;
  reconciliationNotes?: string | null;
  carryForward: boolean;
  carriedForwardFromId?: string | null;
  outcome?: {
    name: string;
    definingObjective: {
      name: string;
      rallyCry: { name: string };
    };
  } | null;
}

interface WeekDetailCardProps {
  commit: WeekDetailCardCommit;
}

const categoryLabels: Record<string, string> = {
  strategic: "Strategic",
  operational: "Operational",
  development: "Development",
};

const statusConfig: Record<string, { label: string; variant: "reconciled" | "draft" | "carry" }> = {
  done: { label: "Done", variant: "reconciled" },
  partial: { label: "Partial", variant: "draft" },
  not_done: { label: "Not Done", variant: "carry" },
};

export function WeekDetailCard({ commit }: WeekDetailCardProps) {
  const statusCfg = commit.reconciliationStatus
    ? statusConfig[commit.reconciliationStatus]
    : null;

  return (
    <div className="rounded-lg border border-border-default bg-bg-primary p-5">
      {/* Header: Priority + Title + Chess Category + Effort + Status */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <Badge variant="priority">P{commit.priority}</Badge>
          <span className="text-sm font-semibold text-text-primary">
            {commit.title}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Badge
            variant={
              commit.chessCategory as
                | "strategic"
                | "operational"
                | "development"
            }
          >
            {categoryLabels[commit.chessCategory] || commit.chessCategory}
          </Badge>
          <Badge variant="effort">{commit.effortSize}</Badge>
          {statusCfg && (
            <Badge variant={statusCfg.variant}>{statusCfg.label}</Badge>
          )}
        </div>
      </div>

      {/* RCDO breadcrumb */}
      {commit.outcome && (
        <div className="mt-2 flex items-center gap-1 text-xs text-text-muted">
          <span>{commit.outcome.definingObjective.rallyCry.name}</span>
          <ChevronRight size={12} />
          <span>{commit.outcome.definingObjective.name}</span>
          <ChevronRight size={12} />
          <span className="text-accent-primary">{commit.outcome.name}</span>
        </div>
      )}

      {/* Description */}
      {commit.description && (
        <p className="mt-2 text-sm text-text-secondary line-clamp-2">
          {commit.description}
        </p>
      )}

      {/* Reconciliation notes */}
      {commit.reconciliationNotes && (
        <div className="mt-3 flex items-start gap-2 rounded-md bg-bg-surface p-3">
          <MessageSquare size={14} className="mt-0.5 text-text-muted" />
          <p className="text-sm text-text-secondary">
            {commit.reconciliationNotes}
          </p>
        </div>
      )}
    </div>
  );
}
