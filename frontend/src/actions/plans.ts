"use server";

import { revalidatePath } from "next/cache";
import { apiServer } from "@/lib/api/server";
import type { PersonalAnalytics, WeekDiff } from "@/lib/api/types";

export async function lockPlanAction(planId: string) {
  await apiServer(`/api/plans/${planId}/lock`, { method: "POST" });
  revalidatePath("/commits");
  revalidatePath("/plan");
}

export async function startReconciliationAction(planId: string) {
  await apiServer(`/api/plans/${planId}/start-reconciliation`, { method: "POST" });
  revalidatePath("/plan");
  revalidatePath("/reconciliation");
}

export async function finalizeReconciliationAction(planId: string) {
  await apiServer(`/api/plans/${planId}/finalize`, { method: "POST" });
  revalidatePath("/reconciliation");
  revalidatePath("/history");
}

export async function updateReflectionAction(planId: string, notes: string) {
  await apiServer(`/api/plans/${planId}/reflection`, {
    method: "PATCH",
    body: JSON.stringify({ notes }),
  });
  revalidatePath("/reconciliation");
}

export async function fetchAnalyticsAction() {
  return apiServer<PersonalAnalytics>("/api/plans/analytics");
}

export async function fetchDiffAction(weekA: string, weekB: string) {
  return apiServer<WeekDiff>(`/api/plans/diff?weekA=${weekA}&weekB=${weekB}`);
}
