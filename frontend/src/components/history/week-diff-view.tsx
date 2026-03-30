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

const categoryLabels: Record<string, string> = {
  strategic: "Strategic",
  operational: "Operational",
  development: "Development",
};

const statusLabels: Record<string, { label: string; variant: "reconciled" | "draft" | "carry" }> = {
  done: { label: "Done", variant: "reconciled" },
  partial: { label: "Partial", variant: "draft" },
  not_done: { label: "Not Done", variant: "carry" },
};

interface DiffSectionConfig {
  key: string;
  label: string;
  description: string;
  icon: typeof Plus;
  accentColor: string;
  iconBg: string;
  items: DiffCommit[];
}

export function WeekDiffView({ diff, onClose }: WeekDiffViewProps) {
  const sections: DiffSectionConfig[] = [
    {
      key: "added",
      label: "Added",
      description: "Commits that appear in the later week but not in the earlier one — new work that was taken on.",
      icon: Plus,
      accentColor: "text-status-reconciled",
      iconBg: "bg-status-reconciled/10",
      items: diff.added,
    },
    {
      key: "removed",
      label: "Removed",
      description: "Commits from the earlier week that were dropped and don't appear in the later one.",
      icon: Minus,
      accentColor: "text-status-carry",
      iconBg: "bg-status-carry/10",
      items: diff.removed,
    },
    {
      key: "carried",
      label: "Carried Forward",
      description: "Incomplete commits from the earlier week that were carried into the later one.",
      icon: ArrowRight,
      accentColor: "text-status-draft",
      iconBg: "bg-status-draft/10",
      items: diff.carriedForward,
    },
    {
      key: "unchanged",
      label: "Unchanged",
      description: "Commits that appear in both weeks with the same title — ongoing or recurring work.",
      icon: Equal,
      accentColor: "text-text-muted",
      iconBg: "bg-bg-surface",
      items: diff.unchanged,
    },
  ];

  const activeSections = sections.filter((s) => s.items.length > 0);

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
        <div className="grid grid-cols-3 gap-4 mb-8">
          <MetricCard
            label="Commits"
            weekA={diff.weekA.commitCount}
            weekB={diff.weekB.commitCount}
            delta={diff.weekB.commitCount - diff.weekA.commitCount}
          />
          <MetricCard
            label="Completion"
            weekA={diff.metrics.weekA.completionPct}
            weekB={diff.metrics.weekB.completionPct}
            delta={diff.metrics.weekB.completionPct - diff.metrics.weekA.completionPct}
            suffix="%"
          />
          <MetricCard
            label="Alignment"
            weekA={diff.metrics.weekA.alignmentPct}
            weekB={diff.metrics.weekB.alignmentPct}
            delta={diff.metrics.weekB.alignmentPct - diff.metrics.weekA.alignmentPct}
            suffix="%"
          />
        </div>

        {/* Diff Sections */}
        <div className="space-y-8">
          {activeSections.map((section, sectionIdx) => (
            <motion.div
              key={section.key}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, delay: sectionIdx * 0.06 }}
            >
              {/* Section header */}
              <div className="flex items-start gap-3 mb-3">
                <span className={cn("mt-0.5 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-md", section.iconBg)}>
                  <section.icon size={13} className={section.accentColor} strokeWidth={2.5} />
                </span>
                <div>
                  <div className="flex items-baseline gap-2">
                    <h3 className="text-sm font-semibold text-text-primary">{section.label}</h3>
                    <span className="text-xs text-text-muted">{section.items.length}</span>
                  </div>
                  <p className="text-xs text-text-muted mt-0.5">{section.description}</p>
                </div>
              </div>

              {/* Commit cards — matches CommitCard / WeekDetailCard styling */}
              <div className="space-y-2">
                {section.items.map((commit, i) => (
                  <motion.div
                    key={commit.id}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.15, delay: sectionIdx * 0.06 + i * 0.03 }}
                    className="rounded-lg border border-border-default bg-bg-primary p-4 transition-colors hover:border-border-strong"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        {/* Diff type indicator dot */}
                        <span className={cn("h-2 w-2 flex-shrink-0 rounded-full", getDotColor(section.key))} />
                        <p className="text-sm font-medium text-text-primary truncate">
                          {commit.title}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        {commit.reconciliationStatus && statusLabels[commit.reconciliationStatus] && (
                          <Badge variant={statusLabels[commit.reconciliationStatus].variant}>
                            {statusLabels[commit.reconciliationStatus].label}
                          </Badge>
                        )}
                        <Badge variant={commit.chessCategory as "strategic" | "operational" | "development"}>
                          {categoryLabels[commit.chessCategory] || commit.chessCategory}
                        </Badge>
                        <Badge variant="effort">{commit.effortSize}</Badge>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

function getDotColor(sectionKey: string): string {
  switch (sectionKey) {
    case "added":
      return "bg-status-reconciled";
    case "removed":
      return "bg-status-carry";
    case "carried":
      return "bg-status-draft";
    default:
      return "bg-border-strong";
  }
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
