import { PlanCommitRow } from "./plan-commit-row";
import { cn } from "@/lib/utils";

const categoryConfig: Record<string, { label: string; color: string }> = {
  strategic: { label: "Strategic", color: "bg-chess-strategic" },
  operational: { label: "Operational", color: "bg-chess-operational" },
  development: { label: "Development", color: "bg-chess-development" },
};

interface PlanCategoryGroupProps {
  category: string;
  commits: {
    id: string;
    title: string;
    description: string | null;
    priority: number;
    effortSize: "S" | "M" | "L";
    carriedForwardFromId: string | null;
    carriedForwardFrom: {
      reconciliationNotes?: string | null;
      weeklyPlanSummary?: { weekStartDate: string } | null;
    } | null;
    outcome: {
      id: string;
      name: string;
      definingObjective: {
        id: string;
        name: string;
        rallyCry: { id: string; name: string };
      };
    } | null;
  }[];
}

export function PlanCategoryGroup({ category, commits }: PlanCategoryGroupProps) {
  const config = categoryConfig[category] || { label: category, color: "bg-text-muted" };

  const effortCounts = { S: 0, M: 0, L: 0 };
  commits.forEach((c) => effortCounts[c.effortSize]++);

  return (
    <div className="mb-6">
      <div className="mb-3 flex items-center gap-2">
        <span className={cn("inline-block h-2.5 w-2.5 rounded-full", config.color)} />
        <span className="text-base font-semibold text-text-primary">{config.label}</span>
        <span className="text-sm text-text-muted">
          {commits.length} {commits.length === 1 ? "commit" : "commits"}
          <span className="ml-4 text-xs text-text-muted">({effortCounts.S}S · {effortCounts.M}M · {effortCounts.L}L)</span>
        </span>
      </div>
      <div className="space-y-2">
        {commits.map((commit) => (
          <PlanCommitRow key={commit.id} commit={commit} />
        ))}
      </div>
    </div>
  );
}
