import { apiServer } from "@/lib/api/server";
import type { ManagerInsightsResponse } from "@/lib/api/types";
import { AiInsightsPanel } from "./ai-insights-panel";

interface AiInsightsLoaderProps {
  weekStart: string;
  userId?: string;
}

export async function AiInsightsLoader({ weekStart, userId }: AiInsightsLoaderProps) {
  let insights: ManagerInsightsResponse["insights"] = [];

  try {
    const endpoint = userId
      ? `/api/ai/member-insights?userId=${userId}&weekStart=${weekStart}`
      : `/api/ai/manager-insights?weekStart=${weekStart}`;

    const data = await apiServer<ManagerInsightsResponse>(endpoint);
    insights = data?.insights || [];
  } catch {
    // AI unavailable — render panel with empty state
  }

  return (
    <AiInsightsPanel
      insights={insights}
    />
  );
}
