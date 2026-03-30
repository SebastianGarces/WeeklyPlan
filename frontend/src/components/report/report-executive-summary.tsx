"use client";

import { useState, useTransition, useEffect } from "react";
import { Sparkles, RefreshCw } from "lucide-react";
import { fetchReportSummaryAction } from "@/actions/report";
import { fetchInsightsAction } from "@/actions/ai";
import { AiInsightsPanel } from "@/components/manager/ai-insights-panel";
import type { AiInsight } from "@/lib/api/types";

interface ReportExecutiveSummaryProps {
  weekStart: string;
}

export function ReportExecutiveSummary({ weekStart }: ReportExecutiveSummaryProps) {
  const [summary, setSummary] = useState<string | null>(null);
  const [insights, setInsights] = useState<AiInsight[] | null>(null);
  const [isPending, startTransition] = useTransition();
  const [lastFetchedWeek, setLastFetchedWeek] = useState<string | null>(null);

  useEffect(() => {
    if (lastFetchedWeek === weekStart) return;
    setSummary(null);
    setInsights(null);
    setLastFetchedWeek(weekStart);
    startTransition(async () => {
      try {
        const [summaryData, insightsData] = await Promise.all([
          fetchReportSummaryAction(weekStart).catch(() => null),
          fetchInsightsAction(weekStart).catch(() => null),
        ]);
        setSummary(summaryData?.summary || null);
        setInsights(insightsData?.insights || []);
      } catch {
        setSummary(null);
        setInsights([]);
      }
    });
  }, [weekStart, lastFetchedWeek]);

  // Loading state
  if (isPending) {
    return (
      <div className="report-section mb-8 rounded-lg border border-accent-primary/20 bg-accent-primary/5 px-5 py-4">
        <div className="flex items-center gap-2 text-sm text-accent-primary">
          <RefreshCw size={16} className="animate-spin" />
          Generating executive summary...
        </div>
      </div>
    );
  }

  // Not yet loaded
  if (!lastFetchedWeek) return null;

  // No data available
  if (!summary && (!insights || insights.length === 0)) {
    return null;
  }

  return (
    <div className="report-section mb-8 rounded-lg border border-accent-primary/20 bg-accent-primary/5">
      <div className="flex items-center gap-2 px-5 py-4">
        <Sparkles size={18} className="text-accent-primary" />
        <h3 className="text-sm font-semibold text-text-primary">Executive Summary</h3>
      </div>

      {summary && (
        <div className="border-t border-accent-primary/10 px-5 py-4">
          <p className="text-sm leading-relaxed text-text-secondary">{summary}</p>
        </div>
      )}

      {insights && insights.length > 0 && (
        <div className="border-t border-accent-primary/10 px-5 pb-5 pt-4">
          <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-text-muted">
            Key Insights
          </h4>
          <AiInsightsPanel insights={insights} />
        </div>
      )}
    </div>
  );
}
