"use client";

import { useState, useTransition } from "react";
import { Sparkles, RefreshCw } from "lucide-react";
import { fetchInsightsAction } from "@/actions/ai";
import type { AiInsight } from "@/lib/api/types";
import { AiInsightsPanel } from "./ai-insights-panel";

interface AiInsightsTriggerProps {
  weekStart: string;
  userId?: string;
}

export function AiInsightsTrigger({ weekStart, userId }: AiInsightsTriggerProps) {
  const [insights, setInsights] = useState<AiInsight[] | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleFetch() {
    startTransition(async () => {
      try {
        const data = await fetchInsightsAction(weekStart, userId);
        setInsights(data?.insights || []);
      } catch {
        setInsights([]);
      }
    });
  }

  // Not yet requested — show the trigger button
  if (insights === null && !isPending) {
    return (
      <div className="mb-8">
        <button
          onClick={handleFetch}
          className="inline-flex items-center gap-2 rounded-lg border border-accent-primary/30 bg-accent-primary/5 px-4 py-2.5 text-sm font-medium text-accent-primary transition-colors hover:bg-accent-primary/10"
        >
          <Sparkles size={16} />
          Get AI Insights
        </button>
      </div>
    );
  }

  // Loading
  if (isPending) {
    return (
      <div className="mb-8 rounded-lg border border-accent-primary/20 bg-accent-primary/5 px-5 py-4">
        <div className="flex items-center gap-2 text-sm text-accent-primary">
          <RefreshCw size={16} className="animate-spin" />
          Generating insights...
        </div>
      </div>
    );
  }

  // Results
  return (
    <div className="mb-8 rounded-lg border border-accent-primary/20 bg-accent-primary/5">
      <div className="flex items-center justify-between px-5 py-4">
        <div className="flex items-center gap-2">
          <Sparkles size={18} className="text-accent-primary" />
          <h3 className="text-sm font-semibold text-text-primary">AI Insights</h3>
          {insights && insights.length > 0 && (
            <span className="rounded-full bg-accent-primary/20 px-2 py-0.5 text-xs font-medium text-accent-primary">
              {insights.length}
            </span>
          )}
        </div>
        <button
          onClick={handleFetch}
          className="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium text-text-secondary transition-colors hover:bg-bg-surface hover:text-text-primary"
        >
          <RefreshCw size={14} />
          Refresh
        </button>
      </div>
      <div className="border-t border-accent-primary/10 px-5 pb-5 pt-4">
        <AiInsightsPanel insights={insights || []} />
      </div>
    </div>
  );
}
