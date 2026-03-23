interface FocusDistributionProps {
  distribution: {
    strategic: { count: number; percentage: number };
    operational: { count: number; percentage: number };
    development: { count: number; percentage: number };
  };
}

export function FocusDistribution({ distribution }: FocusDistributionProps) {
  const { strategic, operational, development } = distribution;

  return (
    <div className="mb-6">
      <h3 className="text-sm font-semibold text-text-primary mb-3">Focus Distribution</h3>
      <div className="flex overflow-hidden rounded-full h-3 bg-bg-surface">
        {strategic.percentage > 0 && (
          <div
            className="h-full bg-chess-strategic"
            style={{ width: `${strategic.percentage}%` }}
          />
        )}
        {operational.percentage > 0 && (
          <div
            className="h-full bg-chess-operational"
            style={{ width: `${operational.percentage}%` }}
          />
        )}
        {development.percentage > 0 && (
          <div
            className="h-full bg-chess-development"
            style={{ width: `${development.percentage}%` }}
          />
        )}
      </div>
      <div className="mt-3 flex items-center gap-6">
        <span className="flex items-center gap-1.5 text-xs text-text-secondary">
          <span className="inline-block h-2 w-2 rounded-full bg-chess-strategic" />
          Strategic {strategic.percentage}%
        </span>
        <span className="flex items-center gap-1.5 text-xs text-text-secondary">
          <span className="inline-block h-2 w-2 rounded-full bg-chess-operational" />
          Operational {operational.percentage}%
        </span>
        <span className="flex items-center gap-1.5 text-xs text-text-secondary">
          <span className="inline-block h-2 w-2 rounded-full bg-chess-development" />
          Development {development.percentage}%
        </span>
      </div>
    </div>
  );
}
