"use client";

import type { WeekDiff, DiffCommit } from "@/lib/api/types";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { X, Plus, Minus, ArrowRight, Equal, TrendingUp, TrendingDown } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { formatWeekRange } from "@/lib/week";

interface WeekDiffViewProps {
  diff: WeekDiff;
  onClose: () => void;
}

interface DiffSectionConfig {
  key: string;
  label: string;
  icon: typeof Plus;
  borderColor: string;
  iconColor: string;
  bgColor: string;
  items: DiffCommit[];
}

export function WeekDiffView({ diff, onClose }: WeekDiffViewProps) {
  const sections: DiffSectionConfig[] = [
    { key: "added", label: "Added", icon: Plus, borderColor: "border-l-status-reconciled", iconColor: "text-status-reconciled", bgColor: "bg-status-reconciled-bg", items: diff.added },
    { key: "removed", label: "Removed", icon: Minus, borderColor: "border-l-status-carry", iconColor: "text-status-carry", bgColor: "bg-status-carry-bg", items: diff.removed },
    { key: "carried", label: "Carried Forward", icon: ArrowRight, borderColor: "border-l-status-draft", iconColor: "text-status-draft", bgColor: "bg-status-draft-bg", items: diff.carriedForward },
    { key: "unchanged", label: "Unchanged", icon: Equal, borderColor: "border-l-border-strong", iconColor: "text-text-muted", bgColor: "bg-bg-surface", items: diff.unchanged },
  ];

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 16 }}
        transition={{ duration: 0.25 }}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-lg font-bold text-text-primary">Week Comparison</h2>
            <p className="text-sm text-text-secondary">
              {formatWeekRange(diff.weekA.weekStartDate)} vs {formatWeekRange(diff.weekB.weekStartDate)}
            </p>
          </div>
          <button
            onClick={onClose}
            className="flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium text-text-secondary transition-colors hover:bg-bg-surface hover:text-text-primary"
            aria-label="Close comparison"
          >
            <X size={16} />
            Close
          </button>
        </div>

        {/* Metrics Comparison */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <MetricCard
            label="Commits"
            weekA={diff.metrics.commitCount.weekA}
            weekB={diff.metrics.commitCount.weekB}
            delta={diff.metrics.commitCount.delta}
          />
          <MetricCard
            label="Completion"
            weekA={diff.metrics.completionPercentage.weekA}
            weekB={diff.metrics.completionPercentage.weekB}
            delta={diff.metrics.completionPercentage.delta}
            suffix="%"
          />
          <MetricCard
            label="Alignment"
            weekA={diff.metrics.alignmentPercentage.weekA}
            weekB={diff.metrics.alignmentPercentage.weekB}
            delta={diff.metrics.alignmentPercentage.delta}
            suffix="%"
          />
        </div>

        {/* Diff Sections */}
        <div className="space-y-6">
          {sections.map((section) =>
            section.items.length > 0 ? (
              <motion.div
                key={section.key}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
              >
                <div className="flex items-center gap-2 mb-3">
                  <section.icon size={16} className={section.iconColor} />
                  <h3 className="text-sm font-semibold text-text-primary">{section.label}</h3>
                  <span className="rounded-full bg-bg-surface px-2 py-0.5 text-xs font-medium text-text-secondary">
                    {section.items.length}
                  </span>
                </div>
                <div className="space-y-2">
                  {section.items.map((commit, i) => (
                    <motion.div
                      key={commit.id}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.15, delay: i * 0.03 }}
                      className={cn(
                        "flex items-center gap-3 rounded-lg border border-l-4 p-3",
                        section.borderColor,
                        section.bgColor
                      )}
                    >
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-text-primary truncate">
                          {commit.title}
                        </p>
                        {commit.outcomeName && (
                          <p className="text-xs text-text-muted truncate mt-0.5">
                            {commit.outcomeName}
                          </p>
                        )}
                      </div>
                      <Badge variant={commit.chessCategory as "strategic" | "operational" | "development"}>
                        {commit.chessCategory}
                      </Badge>
                      <Badge variant="effort">{commit.effortSize}</Badge>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            ) : null
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

function MetricCard({
  label,
  weekA,
  weekB,
  delta,
  suffix = "",
}: {
  label: string;
  weekA: number;
  weekB: number;
  delta: number;
  suffix?: string;
}) {
  const isPositive = delta > 0;
  const isNeutral = delta === 0;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.2 }}
      className="rounded-lg border border-border-default bg-bg-primary p-4"
    >
      <p className="text-xs font-semibold text-text-secondary mb-2">{label}</p>
      <div className="flex items-center justify-between">
        <div className="flex items-baseline gap-3">
          <span className="text-lg font-bold text-text-primary">
            {weekA}{suffix}
          </span>
          <ArrowRight size={14} className="text-text-muted" />
          <span className="text-lg font-bold text-text-primary">
            {weekB}{suffix}
          </span>
        </div>
        <span
          className={cn(
            "flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold",
            isNeutral
              ? "bg-bg-surface text-text-muted"
              : isPositive
              ? "bg-status-reconciled-bg text-status-reconciled"
              : "bg-status-carry-bg text-status-carry"
          )}
        >
          {!isNeutral &&
            (isPositive ? (
              <TrendingUp size={12} />
            ) : (
              <TrendingDown size={12} />
            ))}
          {isPositive ? "+" : ""}
          {delta}{suffix}
        </span>
      </div>
    </motion.div>
  );
}
