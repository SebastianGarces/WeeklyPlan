interface PerformanceAnalyticsProps {
  avgCompletion: number;
  avgAlignment: number;
  currentCompletion: number;
  currentAlignment: number;
}

export function PerformanceAnalytics({
  avgCompletion,
  avgAlignment,
  currentCompletion,
  currentAlignment,
}: PerformanceAnalyticsProps) {
  return (
    <div className="grid grid-cols-2 gap-4 mb-6">
      <div className="rounded-lg border border-border-default bg-bg-primary p-5">
        <div className="text-xs font-semibold text-text-secondary mb-2">Completion Rate</div>
        <div
          className={`text-2xl font-bold ${
            currentCompletion >= 80 ? "text-status-reconciled" : "text-chess-operational"
          }`}
        >
          {currentCompletion}%
        </div>
        <div className="text-xs text-text-muted mt-1">avg {avgCompletion}%</div>
      </div>
      <div className="rounded-lg border border-border-default bg-bg-primary p-5">
        <div className="text-xs font-semibold text-text-secondary mb-2">Alignment Rate</div>
        <div
          className={`text-2xl font-bold ${
            currentAlignment >= 80 ? "text-status-reconciled" : "text-chess-operational"
          }`}
        >
          {currentAlignment}%
        </div>
        <div className="text-xs text-text-muted mt-1">avg {avgAlignment}%</div>
      </div>
    </div>
  );
}
