"use client";

import { useMemo } from "react";
import type { FocusTrendEntry } from "@/lib/api/types";
import { motion } from "motion/react";

interface FocusEvolutionProps {
  trend: FocusTrendEntry[];
}

const CATEGORY_CONFIG = {
  strategic: { label: "Strategic", color: "bg-chess-strategic" },
  operational: { label: "Operational", color: "bg-chess-operational" },
  development: { label: "Development", color: "bg-chess-development" },
};

export function FocusEvolution({ trend }: FocusEvolutionProps) {
  const data = useMemo(() => [...trend].reverse().slice(-8), [trend]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.15 }}
      className="rounded-lg border border-border-default bg-bg-primary p-5"
    >
      <h3 className="text-sm font-semibold text-text-primary mb-4">Focus Evolution</h3>

      {/* Legend */}
      <div className="flex items-center gap-4 mb-4">
        {Object.entries(CATEGORY_CONFIG).map(([key, cfg]) => (
          <div key={key} className="flex items-center gap-1.5">
            <span className={`h-2.5 w-2.5 rounded-sm ${cfg.color}`} />
            <span className="text-xs text-text-secondary">{cfg.label}</span>
          </div>
        ))}
      </div>

      {data.length === 0 ? (
        <p className="text-sm text-text-muted py-8 text-center">No focus data yet.</p>
      ) : (
        <div className="flex items-end gap-2" style={{ height: 160 }}>
          {data.map((entry, i) => {
            const total = entry.strategic + entry.operational + entry.development;
            if (total === 0) return null;

            const strategicPct = (entry.strategic / total) * 100;
            const operationalPct = (entry.operational / total) * 100;
            const developmentPct = (entry.development / total) * 100;

            return (
              <motion.div
                key={entry.weekStartDate}
                initial={{ scaleY: 0 }}
                animate={{ scaleY: 1 }}
                transition={{ duration: 0.3, delay: i * 0.04 }}
                style={{ originY: 1 }}
                className="flex flex-1 flex-col h-full"
              >
                <div className="flex flex-col flex-1 rounded-md overflow-hidden">
                  {strategicPct > 0 && (
                    <div
                      className="bg-chess-strategic transition-all"
                      style={{ height: `${strategicPct}%` }}
                    />
                  )}
                  {operationalPct > 0 && (
                    <div
                      className="bg-chess-operational transition-all"
                      style={{ height: `${operationalPct}%` }}
                    />
                  )}
                  {developmentPct > 0 && (
                    <div
                      className="bg-chess-development transition-all"
                      style={{ height: `${developmentPct}%` }}
                    />
                  )}
                </div>
                <span className="mt-1.5 text-center text-[9px] text-text-muted">
                  {formatBarLabel(entry.weekStartDate)}
                </span>
              </motion.div>
            );
          })}
        </div>
      )}
    </motion.div>
  );
}

function formatBarLabel(weekStartDate: string): string {
  const [, month, day] = weekStartDate.split("-");
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${months[parseInt(month, 10) - 1]} ${parseInt(day, 10)}`;
}
