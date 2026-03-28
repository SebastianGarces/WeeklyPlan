"use client";

import type { WeeklyHistoryEntry } from "@/lib/api/types";
import { cn } from "@/lib/utils";
import { motion } from "motion/react";

interface WeeklyTrendGridProps {
  history: WeeklyHistoryEntry[];
}

function getCompletionTint(pct: number): string {
  if (pct >= 80) return "bg-status-reconciled/8 border-status-reconciled/20";
  if (pct >= 50) return "bg-status-draft/8 border-status-draft/20";
  return "bg-status-carry/8 border-status-carry/20";
}

function formatGridLabel(weekStartDate: string): string {
  const [, month, day] = weekStartDate.split("-");
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${months[parseInt(month, 10) - 1]} ${parseInt(day, 10)}`;
}

export function WeeklyTrendGrid({ history }: WeeklyTrendGridProps) {
  const data = [...history].reverse().slice(-12);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.25 }}
      className="rounded-lg border border-border-default bg-bg-primary p-5"
    >
      <h3 className="text-sm font-semibold text-text-primary mb-4">Weekly Overview</h3>

      {data.length === 0 ? (
        <p className="text-sm text-text-muted py-4 text-center">No weekly data yet.</p>
      ) : (
        <div className="grid grid-cols-4 gap-3">
          {data.map((week, i) => (
            <motion.div
              key={week.weekStartDate}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.2, delay: 0.1 + i * 0.03 }}
              className={cn(
                "rounded-lg border p-3 transition-colors",
                week.status === "reconciled"
                  ? getCompletionTint(week.completionPercentage)
                  : "bg-bg-surface border-border-default"
              )}
            >
              <p className="text-xs font-semibold text-text-primary">
                {formatGridLabel(week.weekStartDate)}
              </p>
              <p className="text-xs text-text-muted mt-0.5">
                {week.commitCount} commits
              </p>
              <div className="mt-2 flex items-baseline gap-1">
                <span
                  className={cn(
                    "text-lg font-bold",
                    week.completionPercentage >= 80
                      ? "text-status-reconciled"
                      : week.completionPercentage >= 50
                      ? "text-status-draft"
                      : "text-status-carry"
                  )}
                >
                  {week.completionPercentage}%
                </span>
                <span className="text-[10px] text-text-muted">done</span>
              </div>
              <div className="mt-1 flex items-baseline gap-1">
                <span className="text-xs font-medium text-text-secondary">
                  {week.alignmentPercentage}%
                </span>
                <span className="text-[10px] text-text-muted">aligned</span>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </motion.div>
  );
}
