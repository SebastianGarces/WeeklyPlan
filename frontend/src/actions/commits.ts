"use server";

import { revalidatePath } from "next/cache";
import { apiServer } from "@/lib/api/server";

export async function createCommitAction(data: {
  weeklyPlanId: string;
  title: string;
  description?: string;
  outcomeId?: string;
  chessCategory?: string;
  effortSize?: string;
}) {
  await apiServer("/api/commits", {
    method: "POST",
    body: JSON.stringify(data),
  });
  revalidatePath("/commits");
  revalidatePath("/plan");
}

export async function updateCommitAction(
  commitId: string,
  data: {
    title?: string;
    description?: string;
    outcomeId?: string;
    chessCategory?: string;
    priority?: number;
    effortSize?: string;
  }
) {
  await apiServer(`/api/commits/${commitId}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
  revalidatePath("/commits");
  revalidatePath("/plan");
}

export async function deleteCommitAction(commitId: string) {
  await apiServer(`/api/commits/${commitId}`, { method: "DELETE" });
  revalidatePath("/commits");
  revalidatePath("/plan");
}

export async function reorderCommitsAction(planId: string, commitIds: string[]) {
  await apiServer("/api/commits/reorder", {
    method: "PUT",
    body: JSON.stringify({ planId, commitIds }),
  });
  revalidatePath("/commits");
  revalidatePath("/plan");
}

export async function reconcileCommitAction(
  commitId: string,
  data: {
    reconciliationStatus: string;
    reconciliationNotes?: string;
    carryForward?: boolean;
  }
) {
  await apiServer(`/api/commits/${commitId}/reconcile`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
  revalidatePath("/reconciliation");
}
