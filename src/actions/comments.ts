"use server";

import { resolveSession } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { planComments } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

export async function addPlanComment(data: {
  weeklyPlanId: string;
  content: string;
}) {
  const session = await resolveSession();
  if (!session?.user) throw new Error("Unauthorized");

  if (!data.content.trim()) throw new Error("Content is required");

  const userId = (session.user as { id: string }).id;
  const userRole = (session.user as { role: string }).role;

  // Verify the plan exists and the user is authorized (plan owner or their manager)
  const plan = await db.query.weeklyPlans.findFirst({
    where: (wp, { eq: e }) => e(wp.id, data.weeklyPlanId),
    with: {
      user: true,
    },
  });

  if (!plan) throw new Error("Plan not found");

  // Allow: plan owner, their manager, or admin
  const isOwner = plan.userId === userId;
  const isManager = plan.user.managerId === userId;
  const isAdmin = userRole === "admin";

  if (!isOwner && !isManager && !isAdmin) {
    throw new Error("Forbidden");
  }

  const [result] = await db
    .insert(planComments)
    .values({
      weeklyPlanId: data.weeklyPlanId,
      authorId: userId,
      content: data.content.trim(),
    })
    .returning();

  revalidatePath("/plan");
  revalidatePath("/manager");
  return result;
}

export async function getPlanComments(weeklyPlanId: string) {
  const session = await resolveSession();
  if (!session?.user) throw new Error("Unauthorized");

  const comments = await db.query.planComments.findMany({
    where: (pc, { eq: e }) => e(pc.weeklyPlanId, weeklyPlanId),
    orderBy: (pc, { asc }) => [asc(pc.createdAt)],
    with: {
      author: {
        columns: {
          id: true,
          name: true,
        },
      },
    },
  });

  return comments;
}

export async function deletePlanComment(commentId: string) {
  const session = await resolveSession();
  if (!session?.user) throw new Error("Unauthorized");

  const userId = (session.user as { id: string }).id;

  // Only comment author can delete
  const comment = await db.query.planComments.findFirst({
    where: (pc, { eq: e }) => e(pc.id, commentId),
  });

  if (!comment) throw new Error("Comment not found");
  if (comment.authorId !== userId) throw new Error("Forbidden");

  await db.delete(planComments).where(eq(planComments.id, commentId));
  revalidatePath("/plan");
  revalidatePath("/manager");
}
