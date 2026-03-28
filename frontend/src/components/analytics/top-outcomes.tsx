"use client";

import type { TopOutcome } from "@/lib/api/types";
import { Trophy } from "lucide-react";
import { motion } from "motion/react";

interface TopOutcomesProps {
  outcomes: TopOutcome[];
}

export function TopOutcomes({ outcomes }: TopOutcomesProps) {
  const display = outcomes.slice(0, 5);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.2 }}
      className="rounded-lg border border-border-default bg-bg-primary p-5"
    >
      <div className="flex items-center gap-2 mb-4">
        <Trophy size={14} className="text-status-draft" />
        <h3 className="text-sm font-semibold text-text-primary">Top Outcomes</h3>
      </div>

      {display.length === 0 ? (
        <p className="text-sm text-text-muted py-4 text-center">No outcome data yet.</p>
      ) : (
        <ol className="space-y-3">
          {display.map((outcome, i) => (
            <motion.li
              key={outcome.outcomeId}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.2, delay: 0.25 + i * 0.05 }}
              className="flex items-start gap-3"
            >
              <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-accent-primary/10 text-xs font-bold text-accent-primary">
                {i + 1}
              </span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-text-primary truncate">
                  {outcome.outcomeName}
                </p>
                <p className="text-xs text-text-muted truncate">
                  {outcome.rallyCryName} &rsaquo; {outcome.definingObjectiveName}
                </p>
              </div>
              <span className="flex-shrink-0 rounded-full bg-bg-surface px-2.5 py-0.5 text-xs font-semibold text-text-secondary">
                {outcome.count}
              </span>
            </motion.li>
          ))}
        </ol>
      )}
    </motion.div>
  );
}
