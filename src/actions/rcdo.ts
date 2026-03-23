"use server";

import { resolveSession } from "@/lib/auth";
import { db } from "@/lib/db";

export interface RcdoTree {
  id: string;
  name: string;
  definingObjectives: {
    id: string;
    name: string;
    outcomes: {
      id: string;
      name: string;
    }[];
  }[];
}

export interface RcdoSearchResult {
  id: string;
  name: string;
  type: "rallyCry" | "definingObjective" | "outcome";
  path: string;
}

export async function getRcdoHierarchy(): Promise<RcdoTree[]> {
  const session = await resolveSession();
  if (!session?.user) throw new Error("Unauthorized");

  const rallyCries = await db.query.rallyCries.findMany({
    where: (rc, { eq }) => eq(rc.isActive, true),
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

  /* eslint-disable @typescript-eslint/no-explicit-any */
  return (rallyCries as any[]).map((rc) => ({
    id: rc.id as string,
    name: rc.name as string,
    definingObjectives: (rc.definingObjectives as any[]).map((d) => ({
      id: d.id as string,
      name: d.name as string,
      outcomes: (d.outcomes as any[]).map((o) => ({
        id: o.id as string,
        name: o.name as string,
      })),
    })),
  }));
  /* eslint-enable @typescript-eslint/no-explicit-any */
}

export async function searchRcdo(query: string): Promise<RcdoSearchResult[]> {
  const session = await resolveSession();
  if (!session?.user) throw new Error("Unauthorized");

  const hierarchy = await getRcdoHierarchy();
  const q = query.toLowerCase();
  const results: RcdoSearchResult[] = [];

  for (const rc of hierarchy) {
    if (rc.name.toLowerCase().includes(q)) {
      results.push({
        id: rc.id,
        name: rc.name,
        type: "rallyCry",
        path: rc.name,
      });
    }
    for (const d of rc.definingObjectives) {
      if (d.name.toLowerCase().includes(q)) {
        results.push({
          id: d.id,
          name: d.name,
          type: "definingObjective",
          path: `${rc.name} > ${d.name}`,
        });
      }
      for (const o of d.outcomes) {
        if (o.name.toLowerCase().includes(q)) {
          results.push({
            id: o.id,
            name: o.name,
            type: "outcome",
            path: `${rc.name} > ${d.name} > ${o.name}`,
          });
        }
      }
    }
  }

  return results;
}
