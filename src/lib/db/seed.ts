import { config } from "dotenv";
config({ path: ".env.local" });

import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { hash } from "bcryptjs";
import { sql } from "drizzle-orm";
import * as schema from "./schema";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const db = drizzle(pool, { schema });

async function seed() {
  console.log("🌱 Seeding database...");

  // Truncate all tables
  await db.execute(sql`TRUNCATE TABLE weekly_commits, weekly_plans, outcomes, defining_objectives, rally_cries, users CASCADE`);

  // ─── Users ───
  const passwordHash = await hash("password123", 10);

  const [manager] = await db
    .insert(schema.users)
    .values({
      name: "Jordan Manager",
      email: "jordan@example.com",
      passwordHash,
      role: "manager",
    })
    .returning();

  // Admin user
  await db
    .insert(schema.users)
    .values({
      name: "Admin User",
      email: "admin@example.com",
      passwordHash,
      role: "admin",
    });
  console.log("  ✓ Created admin user");

  const memberData = [
    { name: "Alex Johnson", email: "alex@example.com" },
    { name: "Sarah Miller", email: "sarah@example.com" },
    { name: "Mike Chen", email: "mike@example.com" },
    { name: "Lisa Park", email: "lisa@example.com" },
  ];

  const membersResult = await db
    .insert(schema.users)
    .values(
      memberData.map((m) => ({
        ...m,
        passwordHash,
        role: "member" as const,
        managerId: manager.id,
      }))
    )
    .returning();
  const members = membersResult as (typeof manager)[];

  console.log(`  ✓ Created ${1 + members.length} users`);

  // ─── Rally Cries ───
  const rcData = [
    { name: "Revenue Growth", description: "Drive top-line revenue growth through expansion and new markets", sortOrder: 1 },
    { name: "Operational Excellence", description: "Improve internal processes and automation for efficiency", sortOrder: 2 },
    { name: "Customer Delight", description: "Deliver exceptional user experiences and support", sortOrder: 3 },
  ];

  const rcs = await db.insert(schema.rallyCries).values(rcData).returning();
  console.log(`  ✓ Created ${rcs.length} rally cries`);

  // ─── Defining Objectives ───
  const doData = [
    { rallyCryId: rcs[0].id, name: "Platform Expansion", description: "Expand platform capabilities for enterprise clients", sortOrder: 1 },
    { rallyCryId: rcs[0].id, name: "New Market Entry", description: "Enter new market segments and geographies", sortOrder: 2 },
    { rallyCryId: rcs[1].id, name: "Process Automation", description: "Automate key operational workflows", sortOrder: 1 },
    { rallyCryId: rcs[1].id, name: "Testing & Automation", description: "Increase test coverage and CI/CD automation", sortOrder: 2 },
    { rallyCryId: rcs[2].id, name: "User Experience", description: "Improve product UX and performance", sortOrder: 1 },
    { rallyCryId: rcs[2].id, name: "Support Excellence", description: "Deliver fast, reliable customer support", sortOrder: 2 },
  ];

  const dos = await db.insert(schema.definingObjectives).values(doData).returning();
  console.log(`  ✓ Created ${dos.length} defining objectives`);

  // ─── Outcomes ───
  const outcomeData = [
    { definingObjectiveId: dos[0].id, name: "Launch SSO by Q2", description: "Ship SSO integration for enterprise auth", sortOrder: 1 },
    { definingObjectiveId: dos[0].id, name: "Onboard 5 enterprise clients", description: "Close and onboard 5 enterprise accounts", sortOrder: 2 },
    { definingObjectiveId: dos[1].id, name: "Identify 3 target segments", description: "Research and validate 3 new market segments", sortOrder: 1 },
    { definingObjectiveId: dos[1].id, name: "Launch pilot in 1 new market", description: "Run a pilot program in one new market", sortOrder: 2 },
    { definingObjectiveId: dos[2].id, name: "Automate deploy pipeline", description: "Fully automated deployment pipeline", sortOrder: 1 },
    { definingObjectiveId: dos[2].id, name: "Reduce manual QA by 50%", description: "Cut manual QA effort in half through automation", sortOrder: 2 },
    { definingObjectiveId: dos[3].id, name: "Achieve 80% test coverage", description: "Reach 80% code coverage across all services", sortOrder: 1 },
    { definingObjectiveId: dos[3].id, name: "Weekly planning adoption 90%", description: "90% of team members actively use weekly planning", sortOrder: 2 },
    { definingObjectiveId: dos[4].id, name: "Reduce page load to <2s", description: "Optimize page load times to under 2 seconds", sortOrder: 1 },
    { definingObjectiveId: dos[4].id, name: "Increase NPS to 50+", description: "Achieve Net Promoter Score of 50 or higher", sortOrder: 2 },
    { definingObjectiveId: dos[5].id, name: "First response <1hr", description: "Average first response time under 1 hour", sortOrder: 1 },
    { definingObjectiveId: dos[5].id, name: "Resolution rate >95%", description: "Resolve 95%+ of support tickets successfully", sortOrder: 2 },
  ];

  const ocs = await db.insert(schema.outcomes).values(outcomeData).returning();
  console.log(`  ✓ Created ${ocs.length} outcomes`);

  // ─── Weekly Plans & Commits ───
  const allUsers = [manager, ...members];

  // Current week: Monday March 16, 2026
  const currentWeekStart = "2026-03-16";
  const historicalWeeks = ["2026-03-09", "2026-03-02", "2026-02-23"];

  // Create current week DRAFT plans for each user
  for (const user of allUsers) {
    const [plan] = await db
      .insert(schema.weeklyPlans)
      .values({
        userId: user.id,
        weekStartDate: currentWeekStart,
        status: "draft",
      })
      .returning();

    // Add some commits to each draft plan
    const commitCount = 2 + Math.floor(Math.random() * 3); // 2-4 commits
    for (let i = 0; i < commitCount; i++) {
      await db.insert(schema.weeklyCommits).values({
        weeklyPlanId: plan.id,
        outcomeId: ocs[i % ocs.length].id,
        title: `Week task ${i + 1} for ${user.name}`,
        description: `Description for task ${i + 1}`,
        chessCategory: (["strategic", "operational", "development"] as const)[i % 3],
        priority: i + 1,
        effortSize: (["S", "M", "L"] as const)[i % 3],
      });
    }
  }
  console.log(`  ✓ Created current week DRAFT plans for ${allUsers.length} users`);

  // Create historical RECONCILED weeks
  for (const weekStart of historicalWeeks) {
    for (const user of allUsers) {
      const [plan] = await db
        .insert(schema.weeklyPlans)
        .values({
          userId: user.id,
          weekStartDate: weekStart,
          status: "reconciled",
          lockedAt: new Date(`${weekStart}T09:00:00`),
          reconciledAt: new Date(
            new Date(`${weekStart}T17:00:00`).getTime() + 4 * 24 * 60 * 60 * 1000
          ),
        })
        .returning();

      const commitCount = 3 + Math.floor(Math.random() * 3); // 3-5 commits
      for (let i = 0; i < commitCount; i++) {
        const statuses: ("done" | "partial" | "not_done")[] = ["done", "done", "partial", "not_done"];
        const reconciliationStatus = statuses[i % statuses.length];
        await db.insert(schema.weeklyCommits).values({
          weeklyPlanId: plan.id,
          outcomeId: ocs[i % ocs.length].id,
          title: `Historical task ${i + 1} for ${user.name} (${weekStart})`,
          description: `Completed task from week of ${weekStart}`,
          chessCategory: (["strategic", "operational", "development"] as const)[i % 3],
          priority: i + 1,
          effortSize: (["S", "M", "L"] as const)[i % 3],
          reconciliationStatus,
          reconciliationNotes: reconciliationStatus !== "done" ? "Carried forward or partially completed" : null,
          carryForward: reconciliationStatus === "not_done",
        });
      }
    }
  }
  console.log(`  ✓ Created ${historicalWeeks.length} historical RECONCILED weeks for each user`);

  console.log("✅ Seed complete!");
  await pool.end();
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
