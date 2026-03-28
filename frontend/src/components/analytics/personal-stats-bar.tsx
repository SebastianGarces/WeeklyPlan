"use client";

import { cn } from "@/lib/utils";
import { TrendingUp, Target, Hash, Flame } from "lucide-react";
import { motion } from "motion/react";

interface PersonalStatsBarProps {
  avgCompletion: number;
  avgAlignment: number;
  totalCommits: number;
  streakCount: number;
}

const stats = [
  { key: "completion", label: "Avg Completion", icon: TrendingUp, format: (v: number) => `${v}%`, color: (v: number) => v >= 80 ? "text-status-reconciled" : "text-status-draft" },
  { key: "alignment", label: "Avg Alignment", icon: Target, format: (v: number) => `${v}%`, color: (v: number) => v >= 80 ? "text-status-reconciled" : "text-status-draft" },
  { key: "commits", label: "Total Commits", icon: Hash, format: (v: number) => `${v}`, color: () => "text-text-primary" },
  { key: "streak", label: "Streak", icon: Flame, format: (v: number) => `${v}`, color: (v: number) => v >= 3 ? "text-status-reconciled" : "text-text-primary" },
] as const;

export function PersonalStatsBar({ avgCompletion, avgAlignment, totalCommits, streakCount }: PersonalStatsBarProps) {
  const values = [avgCompletion, avgAlignment, totalCommits, streakCount];

  return (
    <div className="grid grid-cols-4 gap-4 mb-8">
      {stats.map((stat, i) => {
        const Icon = stat.icon;
        const value = values[i];
        return (
          <motion.div
            key={stat.key}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, delay: i * 0.06 }}
            className="rounded-lg border border-border-default bg-bg-primary p-5"
          >
            <div className="flex items-center gap-2 mb-2">
              <Icon size={14} className="text-text-muted" />
              <span className="text-xs font-semibold text-text-secondary">{stat.label}</span>
            </div>
            <span className={cn("text-2xl font-bold", stat.color(value))}>
              {stat.format(value)}
            </span>
          </motion.div>
        );
      })}
    </div>
  );
}
