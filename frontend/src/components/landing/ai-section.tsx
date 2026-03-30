"use client";

import { motion } from "motion/react";
import { Sparkles, Brain, BarChart3, FileText } from "lucide-react";

const aiFeatures = [
  {
    icon: Sparkles,
    title: "Commit Suggestions",
    description:
      "AI analyzes your RCDO hierarchy and past 4 weeks of history to suggest relevant weekly commitments.",
    prompt: "Generate commit suggestions based on active RCDO hierarchy and team history...",
    response: `[
  {
    "title": "Finalize Q2 product roadmap",
    "chessCategory": "strategic",
    "effortSize": "L",
    "rationale": "Aligns with Rally Cry 'Ship Q2'"
  }
]`,
  },
  {
    icon: Brain,
    title: "Plan Health Score",
    description:
      "Each weekly plan receives an AI-generated grade (A-F) with actionable insights about balance and alignment.",
    prompt: "Evaluate plan: 6 commits, 83% RCDO aligned, 4S/1M/1L effort distribution...",
    response: `{
  "score": 92,
  "grade": "A",
  "insights": [
    { "message": "Strong strategic alignment",
      "impact": "positive" },
    { "message": "Consider adding an operational item",
      "impact": "neutral" }
  ]
}`,
  },
  {
    icon: BarChart3,
    title: "Team Insights",
    description:
      "AI detects patterns across the team: chronic carry-forwards, alignment gaps, and standout performers.",
    prompt: "Analyze team dashboard: 19 members, 58 commits, 41% strategic...",
    response: `[
  {
    "category": "team_trend",
    "severity": "info",
    "message": "Completion rate up 12% this week"
  },
  {
    "category": "member_alert",
    "severity": "warning",
    "message": "2 members have chronic carry-forwards"
  }
]`,
  },
  {
    icon: FileText,
    title: "Executive Summaries",
    description:
      "AI generates narrative weekly reports combining metrics, trends, and recommendations for stakeholders.",
    prompt: "Generate executive summary for week 2026-03-23, 19 members, 87% completion...",
    response: `"This week showed strong execution across
the team with an 87% completion rate, up
from 75% last week. Strategic alignment
improved to 92%, driven by focused work
on the Q2 product roadmap Rally Cry..."`,
  },
];

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.12 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

export function AiSection() {
  return (
    <section id="ai" className="bg-bg-sidebar py-24">
      <div className="mx-auto max-w-6xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.5 }}
          className="mb-14"
        >
          <span className="mb-3 inline-flex items-center gap-1.5 font-mono text-[11px] tracking-wider text-accent-primary">
            <Sparkles size={12} />
            AI INTEGRATIONS
          </span>
          <h2 className="text-3xl font-bold text-white">
            Powered by Claude
          </h2>
          <p className="mt-3 max-w-lg text-[15px] text-white/40">
            Four distinct AI capabilities via OpenRouter API, each with SHA-256 hash-validated caching
            and 24-hour TTL.
          </p>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-40px" }}
          className="grid gap-6 lg:grid-cols-2"
        >
          {aiFeatures.map((feature) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={feature.title}
                variants={itemVariants}
                className="overflow-hidden rounded-xl border border-white/8 bg-white/[0.02]"
              >
                <div className="p-6 pb-4">
                  <div className="mb-3 flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent-primary/10">
                      <Icon size={18} className="text-accent-primary" />
                    </div>
                    <div>
                      <h3 className="text-[14px] font-semibold text-white">
                        {feature.title}
                      </h3>
                    </div>
                  </div>
                  <p className="text-[13px] leading-relaxed text-white/40">
                    {feature.description}
                  </p>
                </div>

                {/* Mock prompt/response */}
                <div className="border-t border-white/5 bg-black/20 px-5 py-4">
                  <div className="mb-2">
                    <span className="font-mono text-[10px] tracking-wider text-white/20">
                      PROMPT
                    </span>
                    <p className="mt-1 font-mono text-[11px] leading-relaxed text-white/30">
                      {feature.prompt}
                    </p>
                  </div>
                  <div className="mt-3 rounded-md border border-accent-primary/10 bg-accent-primary/[0.03] p-3">
                    <span className="font-mono text-[10px] tracking-wider text-accent-primary/50">
                      RESPONSE
                    </span>
                    <pre className="mt-1 overflow-x-auto font-mono text-[11px] leading-relaxed text-accent-primary/70">
                      {feature.response}
                    </pre>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
