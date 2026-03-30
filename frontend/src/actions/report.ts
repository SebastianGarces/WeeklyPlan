"use server";

import { apiServer } from "@/lib/api/server";
import type { WeeklyTeamReport, ReportSubscription } from "@/lib/api/types";

export async function fetchReportAction(weekStart: string) {
  return apiServer<WeeklyTeamReport>(`/api/manager/report?weekStart=${weekStart}`);
}

export async function fetchReportSummaryAction(weekStart: string) {
  return apiServer<{ summary: string; generatedAt: string }>(`/api/ai/report-summary?weekStart=${weekStart}`);
}

export async function getSubscriptionAction() {
  return apiServer<ReportSubscription>("/api/reports/subscriptions");
}

export async function toggleSubscriptionAction(subscribe: boolean) {
  if (subscribe) {
    return apiServer<ReportSubscription>("/api/reports/subscriptions", { method: "POST" });
  } else {
    return apiServer<ReportSubscription>("/api/reports/subscriptions", { method: "DELETE" });
  }
}
