"use server";

import { revalidatePath } from "next/cache";
import { apiServer } from "@/lib/api/server";
import type { PlanComment } from "@/lib/api/types";

export async function addCommentAction(data: {
  weeklyPlanId: string;
  content: string;
}): Promise<PlanComment> {
  const comment = await apiServer<PlanComment>("/api/comments", {
    method: "POST",
    body: JSON.stringify(data),
  });
  revalidatePath("/manager");
  return comment;
}

export async function deleteCommentAction(commentId: string) {
  await apiServer(`/api/comments/${commentId}`, { method: "DELETE" });
  revalidatePath("/manager");
}
