"use server";

import { apiServer } from "@/lib/api/server";
import type { SuggestCommitsResponse, ManagerInsightsResponse, PlanHealthScore } from "@/lib/api/types";

export async function suggestCommitsAction(weeklyPlanId: string, context?: string) {
  return apiServer<SuggestCommitsResponse>("/api/ai/suggest-commits", {
    method: "POST",
    body: JSON.stringify({ weeklyPlanId, context }),
  });
}

export async function fetchInsightsAction(weekStart: string, userId?: string) {
  const endpoint = userId
    ? `/api/ai/member-insights?userId=${userId}&weekStart=${weekStart}`
    : `/api/ai/manager-insights?weekStart=${weekStart}`;
  return apiServer<ManagerInsightsResponse>(endpoint);
}

export async function fetchPlanHealthScoreAction(planId: string) {
  return apiServer<PlanHealthScore>("/api/ai/plan-health-score", {
    method: "POST",
    body: JSON.stringify({ planId }),
  });
}
