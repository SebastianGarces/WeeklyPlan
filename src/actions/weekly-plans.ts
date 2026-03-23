"use server";

import { resolveSession } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { weeklyPlans, weeklyCommits } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { getNextWeekStart } from "@/lib/week";

export async function getOrCreateWeeklyPlan(weekStartDate: string) {
  const session = await resolveSession();
  if (!session?.user) throw new Error("Unauthorized");
  const userId = session.user.id;

  // Try to find existing plan with commits
  const existing = await db.query.weeklyPlans.findFirst({
    where: (wp, { eq: e, and: a }) =>
      a(e(wp.userId, userId), e(wp.weekStartDate, weekStartDate)),
    with: {
      commits: {
        orderBy: (c, { asc }) => [asc(c.priority)],
        with: {
          outcome: {
            with: {
              definingObjective: {
                with: {
                  rallyCry: true,
                },
              },
            },
          },
          carriedForwardFrom: {
            with: {
              weeklyPlan: {
                columns: { weekStartDate: true },
              },
            },
          },
        },
      },
    },
  });

  if (existing) return existing;

  // Create new DRAFT plan
  const insertResult = await db
    .insert(weeklyPlans)
    .values({ userId, weekStartDate, status: "draft" })
    .returning();
  const plan = insertResult[0];

  return { ...plan, commits: [] as never[] };
}

export async function getWeeklyPlan(weekStartDate: string) {
  const session = await resolveSession();
  if (!session?.user) throw new Error("Unauthorized");
  const userId = session.user.id;

  const existing = await db.query.weeklyPlans.findFirst({
    where: (wp, { eq: e, and: a }) =>
      a(e(wp.userId, userId), e(wp.weekStartDate, weekStartDate)),
    with: {
      commits: {
        orderBy: (c, { asc }) => [asc(c.priority)],
        with: {
          outcome: {
            with: {
              definingObjective: {
                with: {
                  rallyCry: true,
                },
              },
            },
          },
        },
      },
    },
  });

  return existing || null;
}

export async function lockWeeklyPlan(planId: string) {
  const session = await resolveSession();
  if (!session?.user) throw new Error("Unauthorized");

  const plan = await db.query.weeklyPlans.findFirst({
    where: (wp, { eq: e }) => e(wp.id, planId),
    with: { commits: true },
  });

  if (!plan) throw new Error("Plan not found");
  if (plan.userId !== session.user.id) throw new Error("Forbidden");
  if (plan.status !== "draft")
    throw new Error("Plan must be in DRAFT state to lock");
  if (plan.commits.length === 0)
    throw new Error("Plan must have at least 1 commit");

  const missingOutcome = plan.commits.some((c) => !c.outcomeId);
  if (missingOutcome)
    throw new Error("All commits must have an RCDO link");

  const lockResult = await db
    .update(weeklyPlans)
    .set({ status: "locked", lockedAt: new Date(), updatedAt: new Date() })
    .where(eq(weeklyPlans.id, planId))
    .returning();

  revalidatePath("/commits");
  revalidatePath("/plan");
  return lockResult[0];
}

export async function startReconciliation(planId: string) {
  const session = await resolveSession();
  if (!session?.user) throw new Error("Unauthorized");

  const plan = await db.query.weeklyPlans.findFirst({
    where: (wp, { eq: e }) => e(wp.id, planId),
  });

  if (!plan) throw new Error("Plan not found");
  if (plan.userId !== session.user.id) throw new Error("Forbidden");
  if (plan.status !== "locked")
    throw new Error("Plan must be in LOCKED state");

  const reconResult = await db
    .update(weeklyPlans)
    .set({ status: "reconciling", updatedAt: new Date() })
    .where(eq(weeklyPlans.id, planId))
    .returning();

  revalidatePath("/plan");
  revalidatePath("/reconciliation");
  return reconResult[0];
}

export async function finalizeReconciliation(planId: string) {
  const session = await resolveSession();
  if (!session?.user) throw new Error("Unauthorized");

  const plan = await db.query.weeklyPlans.findFirst({
    where: (wp, { eq: e }) => e(wp.id, planId),
    with: { commits: true },
  });

  if (!plan) throw new Error("Plan not found");
  if (plan.userId !== session.user.id) throw new Error("Forbidden");
  if (plan.status !== "reconciling")
    throw new Error("Plan must be in RECONCILING state");

  const unreconciled = plan.commits.filter((c) => !c.reconciliationStatus);
  if (unreconciled.length > 0)
    throw new Error("All commits must be reconciled");

  // Use transaction for atomicity
  return await db.transaction(async (tx) => {
    // Mark plan as reconciled
    const reconciledResult = await tx
      .update(weeklyPlans)
      .set({
        status: "reconciled",
        reconciledAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(weeklyPlans.id, planId))
      .returning();
    const updated = reconciledResult[0];

    // Get items to carry forward
    const carryItems = plan.commits.filter((c) => c.carryForward);

    if (carryItems.length > 0) {
      const nextWeek = getNextWeekStart(plan.weekStartDate);

      // Get or create next week's draft plan
      let nextPlan = await tx.query.weeklyPlans.findFirst({
        where: (wp, { eq: e, and: a }) =>
          a(e(wp.userId, plan.userId), e(wp.weekStartDate, nextWeek)),
      });

      if (!nextPlan) {
        const createdResult = await tx
          .insert(weeklyPlans)
          .values({
            userId: plan.userId,
            weekStartDate: nextWeek,
            status: "draft",
          })
          .returning();
        nextPlan = createdResult[0];
      }

      // Get current max priority in next week's plan
      const existingCommits = await tx
        .select()
        .from(weeklyCommits)
        .where(eq(weeklyCommits.weeklyPlanId, nextPlan.id));

      let maxPriority =
        existingCommits.length > 0
          ? Math.max(...existingCommits.map((c) => c.priority))
          : 0;

      // Create carried-forward commits
      for (const commit of carryItems) {
        maxPriority++;
        await tx.insert(weeklyCommits).values({
          weeklyPlanId: nextPlan.id,
          title: commit.title,
          description: commit.description,
          outcomeId: commit.outcomeId,
          chessCategory: commit.chessCategory,
          effortSize: commit.effortSize,
          priority: maxPriority,
          carriedForwardFromId: commit.id,
        });
      }
    }

    revalidatePath("/reconciliation");
    revalidatePath("/history");
    revalidatePath("/commits");
    return updated;
  });
}

export async function updatePlanReflection(planId: string, notes: string) {
  const session = await resolveSession();
  if (!session?.user) throw new Error("Unauthorized");

  const plan = await db.query.weeklyPlans.findFirst({
    where: (wp, { eq: e }) => e(wp.id, planId),
  });

  if (!plan) throw new Error("Plan not found");
  if (plan.userId !== session.user.id) throw new Error("Forbidden");
  if (plan.status !== "reconciling")
    throw new Error("Plan must be in RECONCILING state");

  const result = await db
    .update(weeklyPlans)
    .set({ reflectionNotes: notes, updatedAt: new Date() })
    .where(eq(weeklyPlans.id, planId))
    .returning();

  revalidatePath("/reconciliation");
  return result[0];
}

export async function getWeeklyPlanDetail(weekStartDate: string, userId?: string) {
  const session = await resolveSession();
  if (!session?.user) throw new Error("Unauthorized");
  const targetUserId = userId || session.user.id;

  const plan = await db.query.weeklyPlans.findFirst({
    where: (wp, { eq: e, and: a }) =>
      a(e(wp.userId, targetUserId), e(wp.weekStartDate, weekStartDate)),
    with: {
      commits: {
        orderBy: (c, { asc }) => [asc(c.priority)],
        with: {
          outcome: {
            with: {
              definingObjective: {
                with: {
                  rallyCry: true,
                },
              },
            },
          },
          carriedForwardFrom: {
            with: {
              weeklyPlan: {
                columns: { weekStartDate: true },
              },
            },
          },
        },
      },
    },
  });

  return plan || null;
}

export async function getUserWeeklyPlans(userId?: string) {
  const session = await resolveSession();
  if (!session?.user) throw new Error("Unauthorized");

  const targetUserId = userId || session.user.id;

  // Only allow viewing another user's plans if the caller is their manager
  if (targetUserId !== session.user.id) {
    const targetUser = await db.query.users.findFirst({
      where: (u, { eq: e }) => e(u.id, targetUserId),
    });
    if (!targetUser) throw new Error("User not found");
    if (targetUser.managerId !== session.user.id) throw new Error("Forbidden");
  }

  const plans = await db.query.weeklyPlans.findMany({
    where: (wp, { eq: e }) => e(wp.userId, targetUserId),
    orderBy: (wp, { desc }) => [desc(wp.weekStartDate)],
    with: { commits: true },
  });

  return plans.map((plan) => {
    const total = plan.commits.length;
    const done = plan.commits.filter(
      (c) => c.reconciliationStatus === "done"
    ).length;
    const aligned = plan.commits.filter((c) => c.outcomeId).length;
    const partial = plan.commits.filter(
      (c) => c.reconciliationStatus === "partial"
    ).length;

    return {
      id: plan.id,
      weekStartDate: plan.weekStartDate,
      status: plan.status,
      commitCount: total,
      completionPercentage:
        total > 0 ? Math.round((done / total) * 100) : 0,
      alignmentPercentage:
        total > 0 ? Math.round((aligned / total) * 100) : 0,
      summary:
        total > 0
          ? `${total} commits \u00b7 ${done} done${partial > 0 ? `, ${partial} partial` : ""}`
          : "No commits",
    };
  });
}
