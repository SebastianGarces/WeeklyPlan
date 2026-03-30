interface PlanSummaryStatsProps {
  totalCommits: number;
  effortCounts: { S: number; M: number; L: number };
  alignmentPercentage: number;
}

export function PlanSummaryStats({
  totalCommits,
  effortCounts,
  alignmentPercentage,
}: PlanSummaryStatsProps) {
  return (
    <div className="grid grid-cols-3 gap-4 mb-8">
      <div className="rounded-lg border border-border-default bg-bg-primary p-5">
        <div className="text-2xl font-bold text-text-primary">{totalCommits}</div>
        <div className="mt-1 text-sm text-text-secondary">Total Commits</div>
      </div>

      <div className="rounded-lg border border-border-default bg-bg-primary p-5">
        <div className="text-2xl font-bold text-text-primary">
          {effortCounts.S}S · {effortCounts.M}M · {effortCounts.L}L
        </div>
        <div className="mt-1 text-sm text-text-secondary">Effort Sizing (Small · Medium · Large)</div>
      </div>

      <div className="rounded-lg border border-border-default bg-bg-primary p-5">
        <div className={`text-2xl font-bold ${alignmentPercentage >= 80 ? "text-status-reconciled" : "text-text-primary"}`}>
          {alignmentPercentage}%
        </div>
        <div className="mt-1 text-sm text-text-secondary">RCDO Aligned</div>
      </div>
    </div>
  );
}
