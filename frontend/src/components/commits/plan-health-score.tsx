"use client";

import { useState } from "react";
import { fetchPlanHealthScoreAction } from "@/actions/ai";
import type { PlanHealthScore as PlanHealthScoreType } from "@/lib/api/types";
import { cn } from "@/lib/utils";
import { Activity, RefreshCw, Loader2, TrendingUp, Minus, TrendingDown } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

const gradeColors: Record<string, { bg: string; text: string; ring: string }> = {
  A: { bg: "bg-status-reconciled/10", text: "text-status-reconciled", ring: "ring-status-reconciled/30" },
  B: { bg: "bg-accent-primary/10", text: "text-accent-primary", ring: "ring-accent-primary/30" },
  C: { bg: "bg-status-draft/10", text: "text-status-draft", ring: "ring-status-draft/30" },
  D: { bg: "bg-[#F97316]/10", text: "text-[#F97316]", ring: "ring-[#F97316]/30" },
  F: { bg: "bg-status-carry/10", text: "text-status-carry", ring: "ring-status-carry/30" },
};

const impactConfig = {
  positive: { icon: TrendingUp, color: "text-status-reconciled", dot: "bg-status-reconciled" },
  neutral: { icon: Minus, color: "text-accent-primary", dot: "bg-accent-primary" },
  negative: { icon: TrendingDown, color: "text-status-draft", dot: "bg-status-draft" },
};

interface PlanHealthScoreProps {
  planId: string;
}

export function PlanHealthScore({ planId }: PlanHealthScoreProps) {
  const [score, setScore] = useState<PlanHealthScoreType | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleCheck() {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchPlanHealthScoreAction(planId);
      setScore(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to check plan health");
    } finally {
      setLoading(false);
    }
  }

  if (!score && !loading && !error) {
    return (
      <button
        onClick={handleCheck}
        className="flex items-center gap-2 rounded-lg border border-border-default bg-bg-primary px-4 py-3 text-sm font-medium text-text-secondary transition-colors hover:border-accent-primary hover:text-accent-primary"
      >
        <Activity size={16} />
        Check Plan Health
      </button>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center gap-3 rounded-lg border border-border-default bg-bg-primary px-4 py-3">
        <Loader2 size={16} className="animate-spin text-accent-primary" />
        <span className="text-sm text-text-secondary">Analyzing plan health...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-between rounded-lg border border-status-carry/30 bg-status-carry-bg px-4 py-3">
        <span className="text-sm text-status-carry">{error}</span>
        <button
          onClick={handleCheck}
          className="text-sm font-medium text-accent-primary hover:underline"
          aria-label="Refresh"
        >
          Retry
        </button>
      </div>
    );
  }

  if (!score) return null;

  const colors = gradeColors[score.grade] || gradeColors.C;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
        className="rounded-lg border border-border-default bg-bg-primary overflow-hidden"
      >
        <div className="flex items-start gap-5 p-5">
          {/* Score badge */}
          <motion.div
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.3, delay: 0.1, ease: "easeOut" }}
            className={cn(
              "flex flex-col items-center justify-center rounded-xl ring-2 p-4 min-w-[80px]",
              colors.bg,
              colors.ring
            )}
          >
            <span className={cn("text-3xl font-bold", colors.text)}>{score.grade}</span>
            <span className={cn("text-lg font-semibold", colors.text)}>{score.score}</span>
          </motion.div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-text-primary">Plan Health</h3>
              <button
                onClick={handleCheck}
                className="flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium text-text-secondary transition-colors hover:bg-bg-surface hover:text-accent-primary"
                aria-label="Refresh"
              >
                <RefreshCw size={12} />
                Refresh
              </button>
            </div>

            {/* Insights */}
            <ul className="space-y-2 mb-3">
              {score.insights.map((insight, i) => {
                const config = impactConfig[insight.impact];
                return (
                  <motion.li
                    key={i}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.2, delay: 0.15 + i * 0.05 }}
                    className="flex items-start gap-2"
                  >
                    <span className={cn("mt-1.5 h-2 w-2 rounded-full flex-shrink-0", config.dot)} />
                    <span className="text-sm text-text-secondary">{insight.message}</span>
                  </motion.li>
                );
              })}
            </ul>

            {/* Summary */}
            <p className="text-xs text-text-muted">{score.summary}</p>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
