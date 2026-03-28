import { cn } from "@/lib/utils";

interface StatusBreakdown {
  done: number;
  partial: number;
  not_done: number;
}

interface ReconciliationProgressProps {
  reviewed: number;
  total: number;
  statusBreakdown?: StatusBreakdown;
}

const segmentColors: Record<string, string> = {
  done: "bg-status-reconciled",
  partial: "bg-status-locked",
  not_done: "bg-status-draft",
};

const segmentLabels: Record<string, string> = {
  done: "done",
  partial: "partial",
  not_done: "not done",
};

export function ReconciliationProgress({
  reviewed,
  total,
  statusBreakdown,
}: ReconciliationProgressProps) {
  const percentage = total > 0 ? Math.round((reviewed / total) * 100) : 0;

  return (
    <div className="mb-6">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-sm font-semibold text-text-primary">
          Completion Progress
        </span>
        <span className="text-sm text-text-secondary">
          <span className="font-bold text-text-primary">{percentage}%</span>{" "}
          {reviewed} of {total} reviewed
        </span>
      </div>

      {/* Status breakdown bar */}
      {statusBreakdown && total > 0 ? (
        <div className="flex h-2 w-full overflow-hidden rounded-full bg-border-default">
          {(["done", "partial", "not_done"] as const).map((key) => {
            const count = statusBreakdown[key];
            if (count === 0) return null;
            const widthPercent = (count / total) * 100;
            return (
              <div
                key={key}
                data-testid="status-segment"
                className={cn(
                  "h-full transition-all",
                  segmentColors[key]
                )}
                style={{ width: `${widthPercent}%` }}
              />
            );
          })}
        </div>
      ) : (
        <div className="h-2 w-full rounded-full bg-border-default">
          <div
            data-testid="progress-fill"
            className={cn(
              "h-full rounded-full transition-all",
              percentage === 100
                ? "bg-status-reconciled"
                : percentage >= 50
                  ? "bg-accent-primary"
                  : "bg-status-draft"
            )}
            style={{ width: `${percentage}%` }}
          />
        </div>
      )}

      {/* Status legend */}
      {statusBreakdown && reviewed > 0 ? (
        <div className="mt-2 flex items-center gap-4">
          {(["done", "partial", "not_done"] as const).map((key) => {
            const count = statusBreakdown[key];
            if (count === 0) return null;
            return (
              <div key={key} className="flex items-center gap-1.5">
                <span
                  className={cn(
                    "inline-block h-2 w-2 rounded-full",
                    segmentColors[key]
                  )}
                />
                <span className="text-xs text-text-secondary">
                  {count} {segmentLabels[key]}
                </span>
              </div>
            );
          })}
        </div>
      ) : percentage === 100 ? (
        <p className="mt-2 text-xs font-medium text-status-reconciled">
          All commits reviewed!
        </p>
      ) : (
        <p className="mt-2 text-xs text-text-muted">
          {total - reviewed} remaining
        </p>
      )}
    </div>
  );
}
