"use client";

import { cn } from "@/lib/utils";
import { motion } from "motion/react";
import {
  BarChart3,
  ClipboardCheck,
  TrendingUp,
  Layers,
} from "lucide-react";

interface ReconciliationSummaryMetricsProps {
  effortCounts: { S: number; M: number; L: number };
  reviewedCount: number;
  totalCount: number;
  completionRate: number;
  categorySplit: {
    strategic: number;
    operational: number;
    development: number;
  };
}

const categoryColors: Record<string, string> = {
  strategic: "bg-chess-strategic",
  operational: "bg-chess-operational",
  development: "bg-chess-development",
};

const categoryLabels: Record<string, string> = {
  strategic: "Strategic",
  operational: "Operational",
  development: "Development",
};

export function ReconciliationSummaryMetrics({
  effortCounts,
  reviewedCount,
  totalCount,
  completionRate,
  categorySplit,
}: ReconciliationSummaryMetricsProps) {
  const totalCategory =
    categorySplit.strategic + categorySplit.operational + categorySplit.development;

  return (
    <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">
      {/* Planned Effort */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2, delay: 0 }}
        className="rounded-lg border border-border-default bg-bg-primary p-4"
      >
        <div className="mb-2 flex items-center gap-2 text-text-muted">
          <BarChart3 size={14} />
          <span className="text-xs font-medium">Planned Effort</span>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-sm font-semibold text-text-primary">
            {effortCounts.S}S
          </span>
          <span className="text-sm font-semibold text-text-primary">
            {effortCounts.M}M
          </span>
          <span className="text-sm font-semibold text-text-primary">
            {effortCounts.L}L
          </span>
        </div>
      </motion.div>

      {/* Reviewed Count */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2, delay: 0.05 }}
        className="rounded-lg border border-border-default bg-bg-primary p-4"
      >
        <div className="mb-2 flex items-center gap-2 text-text-muted">
          <ClipboardCheck size={14} />
          <span className="text-xs font-medium">Reviewed</span>
        </div>
        <span className="text-sm font-semibold text-text-primary">
          {reviewedCount} / {totalCount}
        </span>
      </motion.div>

      {/* Completion Rate */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2, delay: 0.1 }}
        className="rounded-lg border border-border-default bg-bg-primary p-4"
      >
        <div className="mb-2 flex items-center gap-2 text-text-muted">
          <TrendingUp size={14} />
          <span className="text-xs font-medium">Completion</span>
        </div>
        <span className="text-sm font-semibold text-text-primary">
          {completionRate}%
        </span>
      </motion.div>

      {/* Category Split */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2, delay: 0.15 }}
        className="rounded-lg border border-border-default bg-bg-primary p-4"
      >
        <div className="mb-2 flex items-center gap-2 text-text-muted">
          <Layers size={14} />
          <span className="text-xs font-medium">Category Split</span>
        </div>
        {totalCategory > 0 ? (
          <div className="space-y-1">
            {(["strategic", "operational", "development"] as const).map(
              (cat) =>
                categorySplit[cat] > 0 && (
                  <div key={cat} className="flex items-center gap-2">
                    <span
                      className={cn(
                        "inline-block h-2 w-2 rounded-full",
                        categoryColors[cat]
                      )}
                    />
                    <span className="text-xs text-text-secondary">
                      {categoryLabels[cat]}: {categorySplit[cat]}
                    </span>
                  </div>
                )
            )}
          </div>
        ) : (
          <span className="text-xs text-text-muted">No commits</span>
        )}
      </motion.div>
    </div>
  );
}
