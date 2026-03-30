interface HistoryStatsBarProps {
  totalWeeks: number;
  avgCompletion: number;
  totalCommits: number;
  streak: number;
}

export function HistoryStatsBar({
  totalWeeks,
  avgCompletion,
  totalCommits,
  streak,
}: HistoryStatsBarProps) {
  return (
    <div className="grid grid-cols-4 gap-4 mb-8">
      <div className="rounded-lg border border-border-default bg-bg-primary p-5">
        <span className="text-2xl font-bold text-text-primary">
          {totalWeeks}
        </span>
        <p className="mt-1 text-sm text-text-secondary">Total Weeks</p>
      </div>

      <div className="rounded-lg border border-border-default bg-bg-primary p-5">
        <span
          className={`text-2xl font-bold ${
            avgCompletion >= 80
              ? "text-status-reconciled"
              : "text-status-draft"
          }`}
        >
          {avgCompletion}%
        </span>
        <p className="mt-1 text-sm text-text-secondary">Avg Completion</p>
      </div>

      <div className="rounded-lg border border-border-default bg-bg-primary p-5">
        <span className="text-2xl font-bold text-text-primary">
          {totalCommits}
        </span>
        <p className="mt-1 text-sm text-text-secondary">Total Commits</p>
      </div>

      <div className="rounded-lg border border-border-default bg-bg-primary p-5">
        <span className="text-2xl font-bold text-text-primary">
          {streak} weeks
        </span>
        <p className="mt-1 text-sm text-text-secondary">Streak</p>
        <p className="text-xs text-text-muted">above 80% completion</p>
      </div>
    </div>
  );
}
