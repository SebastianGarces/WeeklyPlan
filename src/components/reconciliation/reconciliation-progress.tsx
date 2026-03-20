import { ProgressBar } from "@/components/ui/progress-bar";

interface ReconciliationProgressProps {
  reviewed: number;
  total: number;
}

export function ReconciliationProgress({ reviewed, total }: ReconciliationProgressProps) {
  const percentage = total > 0 ? Math.round((reviewed / total) * 100) : 0;

  return (
    <div className="mb-6">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-sm font-semibold text-text-primary">Completion Progress</span>
        <span className="text-sm text-text-secondary">{reviewed} of {total} reviewed</span>
      </div>
      <ProgressBar value={percentage} />
    </div>
  );
}
