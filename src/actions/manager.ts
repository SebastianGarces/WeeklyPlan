"use server";

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export async function getTeamDashboard(weekStartDate: string) {
  const session = await auth();
  if (!session?.user) throw new Error("Unauthorized");
  if ((session.user as { role: string }).role !== "manager") throw new Error("Forbidden");

  const managerId = (session.user as { id: string }).id;

  const directReports = await db.query.users.findMany({
    where: (u, { eq: e }) => e(u.managerId, managerId),
  });

  const plans = await db.query.weeklyPlans.findMany({
    where: (wp, { eq: e, and: a, inArray }) =>
      a(
        inArray(
          wp.userId,
          directReports.map((r) => r.id)
        ),
        e(wp.weekStartDate, weekStartDate)
      ),
    with: { commits: true },
  });

  let totalCommits = 0;
  let totalAligned = 0;
  let totalDone = 0;
  let totalCarryForward = 0;

  const members = directReports.map((member) => {
    const plan = plans.find((p) => p.userId === member.id);
    const commits = plan?.commits || [];
    const commitCount = commits.length;
    const aligned = commits.filter((c) => c.outcomeId).length;
    const done = commits.filter((c) => c.reconciliationStatus === "done").length;
    const carry = commits.filter((c) => c.carryForward).length;

    totalCommits += commitCount;
    totalAligned += aligned;
    totalDone += done;
    totalCarryForward += carry;

    return {
      userId: member.id,
      name: member.name,
      role: member.role,
      status: plan?.status || "no_plan",
      commitCount,
      alignmentPercentage: commitCount > 0 ? Math.round((aligned / commitCount) * 100) : 0,
      completionPercentage: commitCount > 0 ? Math.round((done / commitCount) * 100) : 0,
    };
  });

  return {
    weekStartDate,
    totalCommits,
    rcdoAlignedPercentage: totalCommits > 0 ? Math.round((totalAligned / totalCommits) * 100) : 0,
    completedPercentage: totalCommits > 0 ? Math.round((totalDone / totalCommits) * 100) : 0,
    carryForwardCount: totalCarryForward,
    members,
  };
}

export async function getTeamMemberDetail(userId: string) {
  const session = await auth();
  if (!session?.user) throw new Error("Unauthorized");
  if ((session.user as { role: string }).role !== "manager") throw new Error("Forbidden");

  const managerId = (session.user as { id: string }).id;

  const user = await db.query.users.findFirst({
    where: (u, { eq: e }) => e(u.id, userId),
  });

  if (!user) throw new Error("User not found");
  if (user.managerId !== managerId) throw new Error("Forbidden");

  const plans = await db.query.weeklyPlans.findMany({
    where: (wp, { eq: e }) => e(wp.userId, userId),
    orderBy: (wp, { desc }) => [desc(wp.weekStartDate)],
    with: {
      commits: {
        orderBy: (c, { asc }) => [asc(c.priority)],
        with: {
          outcome: {
            with: {
              definingObjective: {
                with: { rallyCry: true },
              },
            },
          },
        },
      },
    },
  });

  const currentWeek = plans[0] || null;
  const history = plans.map((plan) => {
    const total = plan.commits.length;
    const done = plan.commits.filter((c) => c.reconciliationStatus === "done").length;
    const aligned = plan.commits.filter((c) => c.outcomeId).length;
    const partial = plan.commits.filter((c) => c.reconciliationStatus === "partial").length;
    const carry = plan.commits.filter((c) => c.carryForward).length;

    return {
      id: plan.id,
      weekStartDate: plan.weekStartDate,
      status: plan.status,
      commitCount: total,
      completionPercentage: total > 0 ? Math.round((done / total) * 100) : 0,
      alignmentPercentage: total > 0 ? Math.round((aligned / total) * 100) : 0,
      carryForwardCount: carry,
      summary: total > 0
        ? `${total} commits · ${done} done${partial > 0 ? `, ${partial} partial` : ""}${carry > 0 ? `, ${carry} carry forward` : ""}`
        : "No commits",
    };
  });

  return {
    user: { id: user.id, name: user.name, role: user.role },
    currentWeek,
    history,
  };
}
