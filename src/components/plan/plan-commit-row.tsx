import { Badge } from "@/components/ui/badge";
import { Lock, ChevronRight } from "lucide-react";

interface PlanCommitRowProps {
  commit: {
    id: string;
    title: string;
    priority: number;
    effortSize: "S" | "M" | "L";
    outcome: {
      id: string;
      name: string;
      definingObjective: {
        id: string;
        name: string;
        rallyCry: { id: string; name: string };
      };
    } | null;
  };
}

export function PlanCommitRow({ commit }: PlanCommitRowProps) {
  return (
    <div className="flex items-center justify-between rounded-lg border border-border-default bg-bg-primary px-5 py-3">
      <div className="flex items-center gap-3">
        <Badge variant="priority">P{commit.priority}</Badge>
        <div>
          <span className="text-sm font-semibold text-text-primary">{commit.title}</span>
          {commit.outcome && (
            <div className="mt-0.5 flex items-center gap-1 text-xs text-text-muted">
              <span>{commit.outcome.definingObjective.rallyCry.name}</span>
              <ChevronRight size={12} />
              <span>{commit.outcome.definingObjective.name}</span>
              <ChevronRight size={12} />
              <span className="text-accent-primary">{commit.outcome.name}</span>
            </div>
          )}
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Badge variant="effort">{commit.effortSize}</Badge>
        <Lock size={14} className="text-text-muted" />
      </div>
    </div>
  );
}
