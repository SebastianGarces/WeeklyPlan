"use server";

import { resolveSession } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  rallyCries,
  definingObjectives,
  outcomes,
  weeklyCommits,
} from "@/lib/db/schema";
import { eq, sql, count, inArray } from "drizzle-orm";

async function requireAdmin() {
  const session = await resolveSession();
  if (!session?.user) throw new Error("Unauthorized");
  if ((session.user as { role: string }).role !== "admin")
    throw new Error("Forbidden");
  return session;
}

// ─── Rally Cries ───

export async function getAdminRcdoHierarchy() {
  await requireAdmin();

  return db.query.rallyCries.findMany({
    orderBy: (rc, { asc }) => [asc(rc.sortOrder)],
    with: {
      definingObjectives: {
        orderBy: (d, { asc }) => [asc(d.sortOrder)],
        with: {
          outcomes: {
            orderBy: (o, { asc }) => [asc(o.sortOrder)],
          },
        },
      },
    },
  });
}

export async function createRallyCry(data: {
  name: string;
  description?: string;
}) {
  await requireAdmin();

  const maxResult = await db
    .select({ maxOrder: sql<number>`COALESCE(MAX(${rallyCries.sortOrder}), 0)` })
    .from(rallyCries);
  const nextOrder = (maxResult[0]?.maxOrder ?? 0) + 1;

  const [result] = await db
    .insert(rallyCries)
    .values({
      name: data.name,
      description: data.description || null,
      sortOrder: nextOrder,
    })
    .returning();

  return result;
}

export async function updateRallyCry(
  id: string,
  data: {
    name?: string;
    description?: string;
    isActive?: boolean;
    sortOrder?: number;
  }
) {
  await requireAdmin();

  const [result] = await db
    .update(rallyCries)
    .set({
      ...(data.name !== undefined && { name: data.name }),
      ...(data.description !== undefined && { description: data.description }),
      ...(data.isActive !== undefined && { isActive: data.isActive }),
      ...(data.sortOrder !== undefined && { sortOrder: data.sortOrder }),
      updatedAt: new Date(),
    })
    .where(eq(rallyCries.id, id))
    .returning();

  return result;
}

export async function deleteRallyCry(id: string) {
  await requireAdmin();
  await db.delete(rallyCries).where(eq(rallyCries.id, id));
}

export async function reorderRallyCries(ids: string[]) {
  await requireAdmin();

  for (let i = 0; i < ids.length; i++) {
    await db
      .update(rallyCries)
      .set({ sortOrder: i + 1, updatedAt: new Date() })
      .where(eq(rallyCries.id, ids[i]));
  }
}

// ─── Defining Objectives ───

export async function createDefiningObjective(data: {
  rallyCryId: string;
  name: string;
  description?: string;
}) {
  await requireAdmin();

  const maxResult = await db
    .select({ maxOrder: sql<number>`COALESCE(MAX(${definingObjectives.sortOrder}), 0)` })
    .from(definingObjectives)
    .where(eq(definingObjectives.rallyCryId, data.rallyCryId));
  const nextOrder = (maxResult[0]?.maxOrder ?? 0) + 1;

  const [result] = await db
    .insert(definingObjectives)
    .values({
      rallyCryId: data.rallyCryId,
      name: data.name,
      description: data.description || null,
      sortOrder: nextOrder,
    })
    .returning();

  return result;
}

export async function updateDefiningObjective(
  id: string,
  data: { name?: string; description?: string; sortOrder?: number }
) {
  await requireAdmin();

  const [result] = await db
    .update(definingObjectives)
    .set({
      ...(data.name !== undefined && { name: data.name }),
      ...(data.description !== undefined && { description: data.description }),
      ...(data.sortOrder !== undefined && { sortOrder: data.sortOrder }),
      updatedAt: new Date(),
    })
    .where(eq(definingObjectives.id, id))
    .returning();

  return result;
}

export async function deleteDefiningObjective(id: string) {
  await requireAdmin();
  await db
    .delete(definingObjectives)
    .where(eq(definingObjectives.id, id));
}

// ─── Outcomes ───

export async function createOutcome(data: {
  definingObjectiveId: string;
  name: string;
  description?: string;
}) {
  await requireAdmin();

  const maxResult = await db
    .select({ maxOrder: sql<number>`COALESCE(MAX(${outcomes.sortOrder}), 0)` })
    .from(outcomes)
    .where(eq(outcomes.definingObjectiveId, data.definingObjectiveId));
  const nextOrder = (maxResult[0]?.maxOrder ?? 0) + 1;

  const [result] = await db
    .insert(outcomes)
    .values({
      definingObjectiveId: data.definingObjectiveId,
      name: data.name,
      description: data.description || null,
      sortOrder: nextOrder,
    })
    .returning();

  return result;
}

export async function updateOutcome(
  id: string,
  data: { name?: string; description?: string; sortOrder?: number }
) {
  await requireAdmin();

  const [result] = await db
    .update(outcomes)
    .set({
      ...(data.name !== undefined && { name: data.name }),
      ...(data.description !== undefined && { description: data.description }),
      ...(data.sortOrder !== undefined && { sortOrder: data.sortOrder }),
      updatedAt: new Date(),
    })
    .where(eq(outcomes.id, id))
    .returning();

  return result;
}

export async function deleteOutcome(id: string) {
  await requireAdmin();
  await db.delete(outcomes).where(eq(outcomes.id, id));
}

// ─── Impact Analysis ───

export async function getRallyCryImpact(rallyCryId: string) {
  await requireAdmin();

  // Find all outcomes under this rally cry
  const dos = await db.query.definingObjectives.findMany({
    where: (d, { eq: e }) => e(d.rallyCryId, rallyCryId),
    with: { outcomes: true },
  });

  const outcomeIds = dos.flatMap((d) => d.outcomes.map((o) => o.id));

  if (outcomeIds.length === 0) {
    return { commitCount: 0 };
  }

  const result = await db
    .select({ total: count() })
    .from(weeklyCommits)
    .where(inArray(weeklyCommits.outcomeId, outcomeIds));

  return { commitCount: result[0]?.total ?? 0 };
}
