"use client";

import { motion } from "motion/react";
import {
  Target,
  GitPullRequest,
  Users,
  BarChart3,
  Sparkles,
  FileText,
} from "lucide-react";

const features = [
  {
    icon: Target,
    title: "Weekly Commits",
    description:
      "Team members log weekly commitments with priority, effort sizing, and strategic chess categorization.",
    color: "#2563EB",
  },
  {
    icon: GitPullRequest,
    title: "RCDO Framework",
    description:
      "Hierarchical alignment: Rally Cries → Defining Objectives → Outcomes. Every commit maps to strategy.",
    color: "#10B981",
  },
  {
    icon: BarChart3,
    title: "Plan Reconciliation",
    description:
      "End-of-week review cycle with done, partial, and not-done status. Carry-forward tracking across weeks.",
    color: "#F59E0B",
  },
  {
    icon: Users,
    title: "Team Analytics",
    description:
      "Manager dashboard with completion rates, RCDO alignment, capacity points, and per-member breakdowns.",
    color: "#8B5CF6",
  },
  {
    icon: Sparkles,
    title: "AI Insights",
    description:
      "Claude-powered commit suggestions, plan health scores, team trend analysis, and executive summaries.",
    color: "#EC4899",
  },
  {
    icon: FileText,
    title: "Weekly Reports",
    description:
      "Comprehensive exportable reports combining metrics, all commits, AI insights, and RCDO distribution.",
    color: "#06B6D4",
  },
];

const containerVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.08 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

export function FeaturesSection() {
  return (
    <section id="features" className="bg-bg-primary py-24">
      <div className="mx-auto max-w-6xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.5 }}
          className="mb-14"
        >
          <span className="mb-3 inline-block font-mono text-[11px] tracking-wider text-accent-primary">
            CAPABILITIES
          </span>
          <h2 className="text-3xl font-bold text-text-primary">
            What it does
          </h2>
          <p className="mt-3 max-w-lg text-[15px] text-text-secondary">
            A complete commitment tracking system from individual contributor to team leadership.
          </p>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={feature.title}
                variants={itemVariants}
                className="group rounded-xl border border-border-default bg-bg-surface p-6 transition-colors hover:border-border-strong"
              >
                <div
                  className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg"
                  style={{ backgroundColor: `${feature.color}10` }}
                >
                  <Icon size={20} style={{ color: feature.color }} />
                </div>
                <h3 className="mb-2 text-[15px] font-semibold text-text-primary">
                  {feature.title}
                </h3>
                <p className="text-[13px] leading-relaxed text-text-secondary">
                  {feature.description}
                </p>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
