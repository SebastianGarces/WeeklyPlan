import {
  pgTable,
  pgEnum,
  uuid,
  text,
  boolean,
  integer,
  timestamp,
  date,
  uniqueIndex,
  type AnyPgColumn,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

// ─── Enums ───

export const userRoleEnum = pgEnum("user_role", ["member", "manager", "admin"]);

export const weekStatusEnum = pgEnum("week_status", [
  "draft",
  "locked",
  "reconciling",
  "reconciled",
]);

export const chessCategoryEnum = pgEnum("chess_category", [
  "strategic",
  "operational",
  "development",
]);

export const effortSizeEnum = pgEnum("effort_size", ["S", "M", "L"]);

export const reconciliationStatusEnum = pgEnum("reconciliation_status", [
  "done",
  "partial",
  "not_done",
]);

// ─── Tables ───

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  passwordHash: text("password_hash").notNull(),
  role: userRoleEnum("role").notNull().default("member"),
  managerId: uuid("manager_id").references((): AnyPgColumn => users.id),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const rallyCries = pgTable("rally_cries", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  description: text("description"),
  isActive: boolean("is_active").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const definingObjectives = pgTable("defining_objectives", {
  id: uuid("id").primaryKey().defaultRandom(),
  rallyCryId: uuid("rally_cry_id")
    .notNull()
    .references(() => rallyCries.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  description: text("description"),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const outcomes = pgTable("outcomes", {
  id: uuid("id").primaryKey().defaultRandom(),
  definingObjectiveId: uuid("defining_objective_id")
    .notNull()
    .references(() => definingObjectives.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  description: text("description"),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const weeklyPlans = pgTable(
  "weekly_plans",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    weekStartDate: date("week_start_date").notNull(),
    status: weekStatusEnum("status").notNull().default("draft"),
    lockedAt: timestamp("locked_at"),
    reconciledAt: timestamp("reconciled_at"),
    reflectionNotes: text("reflection_notes"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("weekly_plans_user_week_idx").on(
      table.userId,
      table.weekStartDate
    ),
  ]
);

export const weeklyCommits = pgTable("weekly_commits", {
  id: uuid("id").primaryKey().defaultRandom(),
  weeklyPlanId: uuid("weekly_plan_id")
    .notNull()
    .references(() => weeklyPlans.id, { onDelete: "cascade" }),
  outcomeId: uuid("outcome_id").references(() => outcomes.id, {
    onDelete: "set null",
  }),
  title: text("title").notNull(),
  description: text("description"),
  chessCategory: chessCategoryEnum("chess_category")
    .notNull()
    .default("operational"),
  priority: integer("priority").notNull().default(1),
  effortSize: effortSizeEnum("effort_size").notNull().default("M"),
  reconciliationStatus: reconciliationStatusEnum("reconciliation_status"),
  reconciliationNotes: text("reconciliation_notes"),
  carryForward: boolean("carry_forward").notNull().default(false),
  carriedForwardFromId: uuid("carried_forward_from_id").references(
    (): AnyPgColumn => weeklyCommits.id
  ),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const planComments = pgTable("plan_comments", {
  id: uuid("id").primaryKey().defaultRandom(),
  weeklyPlanId: uuid("weekly_plan_id")
    .notNull()
    .references(() => weeklyPlans.id, { onDelete: "cascade" }),
  authorId: uuid("author_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// ─── Relations ───

export const usersRelations = relations(users, ({ one, many }) => ({
  manager: one(users, {
    fields: [users.managerId],
    references: [users.id],
    relationName: "managerReports",
  }),
  directReports: many(users, { relationName: "managerReports" }),
  weeklyPlans: many(weeklyPlans),
}));

export const rallyCriesRelations = relations(rallyCries, ({ many }) => ({
  definingObjectives: many(definingObjectives),
}));

export const definingObjectivesRelations = relations(
  definingObjectives,
  ({ one, many }) => ({
    rallyCry: one(rallyCries, {
      fields: [definingObjectives.rallyCryId],
      references: [rallyCries.id],
    }),
    outcomes: many(outcomes),
  })
);

export const outcomesRelations = relations(outcomes, ({ one }) => ({
  definingObjective: one(definingObjectives, {
    fields: [outcomes.definingObjectiveId],
    references: [definingObjectives.id],
  }),
}));

export const weeklyPlansRelations = relations(weeklyPlans, ({ one, many }) => ({
  user: one(users, {
    fields: [weeklyPlans.userId],
    references: [users.id],
  }),
  commits: many(weeklyCommits),
  comments: many(planComments),
}));

export const planCommentsRelations = relations(planComments, ({ one }) => ({
  weeklyPlan: one(weeklyPlans, {
    fields: [planComments.weeklyPlanId],
    references: [weeklyPlans.id],
  }),
  author: one(users, {
    fields: [planComments.authorId],
    references: [users.id],
  }),
}));

export const weeklyCommitsRelations = relations(weeklyCommits, ({ one }) => ({
  weeklyPlan: one(weeklyPlans, {
    fields: [weeklyCommits.weeklyPlanId],
    references: [weeklyPlans.id],
  }),
  outcome: one(outcomes, {
    fields: [weeklyCommits.outcomeId],
    references: [outcomes.id],
  }),
  carriedForwardFrom: one(weeklyCommits, {
    fields: [weeklyCommits.carriedForwardFromId],
    references: [weeklyCommits.id],
  }),
}));
