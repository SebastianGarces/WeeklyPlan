"use server";

import { resolveSession } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { weeklyCommits } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

interface CreateCommitInput {
  weeklyPlanId: string;
  title: string;
  description?: string;
  outcomeId?: string;
  chessCategory?: "strategic" | "operational" | "development";
  effortSize?: "S" | "M" | "L";
}

interface UpdateCommitInput {
  title?: string;
  description?: string;
  outcomeId?: string;
  chessCategory?: "strategic" | "operational" | "development";
  priority?: number;
  effortSize?: "S" | "M" | "L";
}

interface ReconcileCommitInput {
  reconciliationStatus: "done" | "partial" | "not_done";
  reconciliationNotes?: string;
  carryForward?: boolean;
}

async function getPlanForCommit(commitId: string) {
  return db.query.weeklyCommits.findFirst({
    where: (c, { eq: e }) => e(c.id, commitId),
    with: { weeklyPlan: true },
  });
}

export async function createCommit(data: CreateCommitInput) {
  const session = await resolveSession();
  if (!session?.user) throw new Error("Unauthorized");

  const plan = await db.query.weeklyPlans.findFirst({
    where: (wp, { eq: e }) => e(wp.id, data.weeklyPlanId),
    with: { commits: true },
  });

  if (!plan) throw new Error("Plan not found");
  if (plan.userId !== session.user.id) throw new Error("Forbidden");
  if (plan.status !== "draft") throw new Error("Can only create commits in DRAFT state");

  const maxPriority = plan.commits.length > 0
    ? Math.max(...plan.commits.map((c) => c.priority))
    : 0;

  const result = await db
    .insert(weeklyCommits)
    .values({
      weeklyPlanId: data.weeklyPlanId,
      title: data.title,
      description: data.description,
      outcomeId: data.outcomeId,
      chessCategory: data.chessCategory || "operational",
      effortSize: data.effortSize || "M",
      priority: maxPriority + 1,
    })
    .returning();

  revalidatePath("/commits");
  revalidatePath("/plan");
  return result[0];
}

export async function updateCommit(commitId: string, data: UpdateCommitInput) {
  const session = await resolveSession();
  if (!session?.user) throw new Error("Unauthorized");

  const commitWithPlan = await getPlanForCommit(commitId);
  if (!commitWithPlan) throw new Error("Commit not found");
  if (commitWithPlan.weeklyPlan.userId !== session.user.id) throw new Error("Forbidden");
  if (commitWithPlan.weeklyPlan.status !== "draft") throw new Error("Can only edit commits in DRAFT state");

  const updateResult = await db
    .update(weeklyCommits)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(weeklyCommits.id, commitId))
    .returning();

  revalidatePath("/commits");
  revalidatePath("/plan");
  return updateResult[0];
}

export async function deleteCommit(commitId: string) {
  const session = await resolveSession();
  if (!session?.user) throw new Error("Unauthorized");

  const commitWithPlan = await getPlanForCommit(commitId);
  if (!commitWithPlan) throw new Error("Commit not found");
  if (commitWithPlan.weeklyPlan.userId !== session.user.id) throw new Error("Forbidden");
  if (commitWithPlan.weeklyPlan.status !== "draft") throw new Error("Can only delete commits in DRAFT state");

  await db.delete(weeklyCommits).where(eq(weeklyCommits.id, commitId));
  revalidatePath("/commits");
  revalidatePath("/plan");
}

export async function reorderCommits(planId: string, commitIds: string[]) {
  const session = await resolveSession();
  if (!session?.user) throw new Error("Unauthorized");

  const plan = await db.query.weeklyPlans.findFirst({
    where: (wp, { eq: e }) => e(wp.id, planId),
  });

  if (!plan) throw new Error("Plan not found");
  if (plan.userId !== session.user.id) throw new Error("Forbidden");
  if (plan.status !== "draft") throw new Error("Can only reorder commits in DRAFT state");

  for (let i = 0; i < commitIds.length; i++) {
    await db
      .update(weeklyCommits)
      .set({ priority: i + 1, updatedAt: new Date() })
      .where(eq(weeklyCommits.id, commitIds[i]));
  }
  revalidatePath("/commits");
  revalidatePath("/plan");
}

export async function reconcileCommit(commitId: string, data: ReconcileCommitInput) {
  const session = await resolveSession();
  if (!session?.user) throw new Error("Unauthorized");

  const commitWithPlan = await getPlanForCommit(commitId);
  if (!commitWithPlan) throw new Error("Commit not found");
  if (commitWithPlan.weeklyPlan.userId !== session.user.id) throw new Error("Forbidden");
  if (commitWithPlan.weeklyPlan.status !== "reconciling") throw new Error("Can only reconcile commits in RECONCILING state");

  const reconcileResult = await db
    .update(weeklyCommits)
    .set({
      reconciliationStatus: data.reconciliationStatus,
      reconciliationNotes: data.reconciliationNotes,
      carryForward: data.carryForward ?? false,
      updatedAt: new Date(),
    })
    .where(eq(weeklyCommits.id, commitId))
    .returning();

  revalidatePath("/reconciliation");
  return reconcileResult[0];
}
