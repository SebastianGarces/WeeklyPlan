"use server";

import { resolveSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { getPreviousWeekStart } from "@/lib/week";

export async function getTeamDashboard(weekStartDate: string) {
  const session = await resolveSession();
  if (!session?.user) throw new Error("Unauthorized");
  const role = (session.user as { role: string }).role;
  if (role !== "manager" && role !== "admin") throw new Error("Forbidden");

  const managerId = (session.user as { id: string }).id;

  const directReports = await db.query.users.findMany({
    where: (u, { eq: e }) => e(u.managerId, managerId),
  });

  if (directReports.length === 0) {
    return {
      weekStartDate,
      totalCommits: 0,
      rcdoAlignedPercentage: 0,
      completedPercentage: 0,
      carryForwardCount: 0,
      trends: { totalCommits: 0, rcdoAligned: 0, completed: 0, carryForward: 0 },
      pendingReviewCount: 0,
      capacityPoints: 0,
      members: [] as {
        userId: string;
        name: string;
        role: string;
        status: string;
        commitCount: number;
        alignmentPercentage: number;
        completionPercentage: number;
      }[],
      rcdoDistribution: {
        rallyCries: [] as { id: string; name: string; commitCount: number; percentage: number; members: { userId: string; name: string; count: number }[] }[],
        unalignedCount: 0,
      },
    };
  }

  const plans = await db.query.weeklyPlans.findMany({
    where: (wp, { eq: e, and: a, inArray }) =>
      a(
        inArray(
          wp.userId,
          directReports.map((r) => r.id)
        ),
        e(wp.weekStartDate, weekStartDate)
      ),
    with: {
      commits: {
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

  // Fetch all active rally cries to include RCs with 0 commits
  const allRallyCries = await db.query.rallyCries.findMany({
    where: (rc, { eq: e }) => e(rc.isActive, true),
    orderBy: (rc, { asc }) => [asc(rc.sortOrder)],
  });

  let totalCommits = 0;
  let totalAligned = 0;
  let totalDone = 0;
  let totalCarryForward = 0;

  // Build a map from userId to name for member lookups
  const memberNameMap = new Map<string, string>();
  for (const r of directReports) {
    memberNameMap.set(r.id, r.name);
  }

  // Build RCDO distribution
  const rcBuckets = new Map<string, { commitCount: number; members: Map<string, number> }>();
  for (const rc of allRallyCries) {
    rcBuckets.set(rc.id, { commitCount: 0, members: new Map() });
  }
  let unalignedCount = 0;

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

    // Bucket commits by rally cry
    for (const commit of commits) {
      const rallyCryId = (commit as any).outcome?.definingObjective?.rallyCry?.id;
      if (rallyCryId && rcBuckets.has(rallyCryId)) {
        const bucket = rcBuckets.get(rallyCryId)!;
        bucket.commitCount++;
        bucket.members.set(member.id, (bucket.members.get(member.id) || 0) + 1);
      } else {
        unalignedCount++;
      }
    }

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

  const totalWithUnaligned = totalCommits;
  const rcdoDistribution = {
    rallyCries: allRallyCries.map((rc) => {
      const bucket = rcBuckets.get(rc.id)!;
      return {
        id: rc.id,
        name: rc.name,
        commitCount: bucket.commitCount,
        percentage: totalWithUnaligned > 0 ? Math.round((bucket.commitCount / totalWithUnaligned) * 100) : 0,
        members: Array.from(bucket.members.entries()).map(([userId, count]) => ({
          userId,
          name: memberNameMap.get(userId) || "Unknown",
          count,
        })),
      };
    }),
    unalignedCount,
  };

  // Compute pending review count (plans with status === "locked")
  const pendingReviewCount = plans.filter((p) => p.status === "locked").length;

  // Compute capacity points: S=1, M=2, L=4
  const effortPointMap: Record<string, number> = { S: 1, M: 2, L: 4 };
  let capacityPoints = 0;
  for (const plan of plans) {
    for (const commit of plan.commits) {
      capacityPoints += effortPointMap[commit.effortSize] || 0;
    }
  }

  // Fetch previous week data for trends
  const prevWeekStart = getPreviousWeekStart(weekStartDate);
  const prevPlans = await db.query.weeklyPlans.findMany({
    where: (wp, { eq: e, and: a, inArray }) =>
      a(
        inArray(
          wp.userId,
          directReports.map((r) => r.id)
        ),
        e(wp.weekStartDate, prevWeekStart)
      ),
    with: {
      commits: true,
    },
  });

  let prevTotalCommits = 0;
  let prevTotalAligned = 0;
  let prevTotalDone = 0;
  let prevTotalCarryForward = 0;

  for (const plan of prevPlans) {
    const commits = plan.commits;
    prevTotalCommits += commits.length;
    prevTotalAligned += commits.filter((c) => c.outcomeId).length;
    prevTotalDone += commits.filter((c) => c.reconciliationStatus === "done").length;
    prevTotalCarryForward += commits.filter((c) => c.carryForward).length;
  }

  const prevRcdoAligned = prevTotalCommits > 0 ? Math.round((prevTotalAligned / prevTotalCommits) * 100) : 0;
  const prevCompleted = prevTotalCommits > 0 ? Math.round((prevTotalDone / prevTotalCommits) * 100) : 0;
  const currentRcdoAligned = totalCommits > 0 ? Math.round((totalAligned / totalCommits) * 100) : 0;
  const currentCompleted = totalCommits > 0 ? Math.round((totalDone / totalCommits) * 100) : 0;

  const trends = {
    totalCommits: totalCommits - prevTotalCommits,
    rcdoAligned: currentRcdoAligned - prevRcdoAligned,
    completed: currentCompleted - prevCompleted,
    carryForward: totalCarryForward - prevTotalCarryForward,
  };

  return {
    weekStartDate,
    totalCommits,
    rcdoAlignedPercentage: currentRcdoAligned,
    completedPercentage: currentCompleted,
    carryForwardCount: totalCarryForward,
    trends,
    pendingReviewCount,
    capacityPoints,
    members,
    rcdoDistribution,
  };
}

export async function getTeamMemberDetail(userId: string) {
  const session = await resolveSession();
  if (!session?.user) throw new Error("Unauthorized");
  const role = (session.user as { role: string }).role;
  if (role !== "manager" && role !== "admin") throw new Error("Forbidden");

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

  // Compute focus distribution from current week commits
  const currentCommits = currentWeek?.commits || [];
  const strategicCount = currentCommits.filter((c) => c.chessCategory === "strategic").length;
  const operationalCount = currentCommits.filter((c) => c.chessCategory === "operational").length;
  const developmentCount = currentCommits.filter((c) => c.chessCategory === "development").length;
  const totalCurrentCommits = currentCommits.length;

  const focusDistribution = {
    strategic: {
      count: strategicCount,
      percentage: totalCurrentCommits > 0 ? Math.round((strategicCount / totalCurrentCommits) * 100) : 0,
    },
    operational: {
      count: operationalCount,
      percentage: totalCurrentCommits > 0 ? Math.round((operationalCount / totalCurrentCommits) * 100) : 0,
    },
    development: {
      count: developmentCount,
      percentage: totalCurrentCommits > 0 ? Math.round((developmentCount / totalCurrentCommits) * 100) : 0,
    },
  };

  // Compute performance analytics from reconciled weeks only
  const reconciledWeeks = history.filter((h) => h.status === "reconciled");
  const avgCompletion = reconciledWeeks.length > 0
    ? Math.round(reconciledWeeks.reduce((sum, h) => sum + h.completionPercentage, 0) / reconciledWeeks.length)
    : 0;
  const avgAlignment = reconciledWeeks.length > 0
    ? Math.round(reconciledWeeks.reduce((sum, h) => sum + h.alignmentPercentage, 0) / reconciledWeeks.length)
    : 0;

  // Current week completion/alignment
  const currentCompletion = history[0]?.completionPercentage || 0;
  const currentAlignment = history[0]?.alignmentPercentage || 0;

  const performanceAnalytics = {
    avgCompletion,
    avgAlignment,
    currentCompletion,
    currentAlignment,
  };

  return {
    user: { id: user.id, name: user.name, role: user.role },
    currentWeek,
    history,
    focusDistribution,
    performanceAnalytics,
  };
}
