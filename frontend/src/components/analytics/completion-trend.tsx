"use client";

import { useMemo } from "react";
import type { WeeklyHistoryEntry } from "@/lib/api/types";
import { motion } from "motion/react";

interface CompletionTrendProps {
  history: WeeklyHistoryEntry[];
}

const SVG_WIDTH = 600;
const SVG_HEIGHT = 200;
const PADDING = { top: 20, right: 20, bottom: 30, left: 40 };

export function CompletionTrend({ history }: CompletionTrendProps) {
  const data = useMemo(() => [...history].reverse().slice(-12), [history]);

  const chartWidth = SVG_WIDTH - PADDING.left - PADDING.right;
  const chartHeight = SVG_HEIGHT - PADDING.top - PADDING.bottom;

  const points = useMemo(() => {
    if (data.length === 0) return [];
    return data.map((entry, i) => ({
      x: PADDING.left + (data.length === 1 ? chartWidth / 2 : (i / (data.length - 1)) * chartWidth),
      y: PADDING.top + chartHeight - (entry.completionPercentage / 100) * chartHeight,
      value: entry.completionPercentage,
      label: formatWeekLabel(entry.weekStartDate),
    }));
  }, [data, chartWidth, chartHeight]);

  const linePath = useMemo(() => {
    if (points.length === 0) return "";
    return points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");
  }, [points]);

  const areaPath = useMemo(() => {
    if (points.length === 0) return "";
    const bottom = PADDING.top + chartHeight;
    return `${linePath} L ${points[points.length - 1].x} ${bottom} L ${points[0].x} ${bottom} Z`;
  }, [linePath, points, chartHeight]);

  const thresholdY = PADDING.top + chartHeight - (80 / 100) * chartHeight;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.1 }}
      className="rounded-lg border border-border-default bg-bg-primary p-5"
    >
      <h3 className="text-sm font-semibold text-text-primary mb-4">Completion Trend</h3>

      {data.length === 0 ? (
        <p className="text-sm text-text-muted py-8 text-center">No history data yet.</p>
      ) : (
        <svg
          viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
          className="w-full h-auto"
          aria-label="Completion trend sparkline"
        >
          <defs>
            <linearGradient id="completionGradient" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="var(--color-accent-primary)" stopOpacity="0.3" />
              <stop offset="100%" stopColor="var(--color-accent-primary)" stopOpacity="0.02" />
            </linearGradient>
          </defs>

          {/* Y-axis labels */}
          {[0, 25, 50, 75, 100].map((v) => {
            const y = PADDING.top + chartHeight - (v / 100) * chartHeight;
            return (
              <g key={v}>
                <line
                  x1={PADDING.left}
                  y1={y}
                  x2={PADDING.left + chartWidth}
                  y2={y}
                  stroke="var(--color-border-default)"
                  strokeWidth="1"
                  strokeDasharray={v === 0 ? "0" : "4 4"}
                />
                <text
                  x={PADDING.left - 8}
                  y={y + 4}
                  textAnchor="end"
                  fill="var(--color-text-muted)"
                  fontSize="10"
                >
                  {v}%
                </text>
              </g>
            );
          })}

          {/* 80% threshold dashed line */}
          <line
            x1={PADDING.left}
            y1={thresholdY}
            x2={PADDING.left + chartWidth}
            y2={thresholdY}
            stroke="var(--color-status-reconciled)"
            strokeWidth="1.5"
            strokeDasharray="6 3"
            opacity="0.5"
          />
          <text
            x={PADDING.left + chartWidth + 4}
            y={thresholdY + 3}
            fill="var(--color-status-reconciled)"
            fontSize="9"
            opacity="0.7"
          >
            80%
          </text>

          {/* Area fill */}
          <path d={areaPath} fill="url(#completionGradient)" />

          {/* Line */}
          <path
            d={linePath}
            fill="none"
            stroke="var(--color-accent-primary)"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Data points */}
          {points.map((p, i) => (
            <g key={i}>
              <circle
                cx={p.x}
                cy={p.y}
                r="4"
                fill="var(--color-bg-primary)"
                stroke="var(--color-accent-primary)"
                strokeWidth="2"
              />
              {/* X-axis label (show every other for readability) */}
              {(data.length <= 6 || i % 2 === 0) && (
                <text
                  x={p.x}
                  y={PADDING.top + chartHeight + 16}
                  textAnchor="middle"
                  fill="var(--color-text-muted)"
                  fontSize="9"
                >
                  {p.label}
                </text>
              )}
            </g>
          ))}
        </svg>
      )}
    </motion.div>
  );
}

function formatWeekLabel(weekStartDate: string): string {
  const [, month, day] = weekStartDate.split("-");
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${months[parseInt(month, 10) - 1]} ${parseInt(day, 10)}`;
}
