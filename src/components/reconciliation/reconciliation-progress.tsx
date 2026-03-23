import { ProgressBar } from "@/components/ui/progress-bar";

interface ReconciliationProgressProps {
  reviewed: number;
  total: number;
}

export function ReconciliationProgress({ reviewed, total }: ReconciliationProgressProps) {
  const percentage = total > 0 ? Math.round((reviewed / total) * 100) : 0;

  const barColor =
    percentage === 100
      ? "bg-status-reconciled"
      : percentage >= 50
        ? "bg-accent-primary"
        : "bg-status-draft";

  return (
    <div className="mb-6">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-sm font-semibold text-text-primary">Completion Progress</span>
        <span className="text-sm text-text-secondary">
          <span className="font-bold text-text-primary">{percentage}%</span>{" "}
          {reviewed} of {total} reviewed
        </span>
      </div>
      <ProgressBar value={percentage} color={barColor} />
      {percentage === 100 ? (
        <p className="mt-2 text-xs font-medium text-status-reconciled">All commits reviewed!</p>
      ) : (
        <p className="mt-2 text-xs text-text-muted">{total - reviewed} remaining</p>
      )}
    </div>
  );
}
