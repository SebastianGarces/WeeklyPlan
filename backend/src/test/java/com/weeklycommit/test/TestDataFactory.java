package com.weeklycommit.test;

import com.weeklycommit.entity.*;
import com.weeklycommit.entity.enums.*;

import java.time.LocalDate;
import java.util.UUID;

/**
 * Static factory methods for creating test entities with sensible defaults.
 */
public final class TestDataFactory {

    private TestDataFactory() {}

    public static User createUser(String email, String name, UserRole role) {
        User user = new User();
        user.setEmail(email);
        user.setName(name);
        user.setPasswordHash("$2a$10$dummyhash");
        user.setRole(role);
        return user;
    }

    public static User createMember(String email) {
        return createUser(email, "Member " + email.split("@")[0], UserRole.member);
    }

    public static User createMember() {
        return createMember("member-" + UUID.randomUUID() + "@example.com");
    }

    public static User createManager(String email) {
        return createUser(email, "Manager " + email.split("@")[0], UserRole.manager);
    }

    public static User createManager() {
        return createManager("manager-" + UUID.randomUUID() + "@example.com");
    }

    public static User createAdmin(String email) {
        return createUser(email, "Admin " + email.split("@")[0], UserRole.admin);
    }

    public static User createAdmin() {
        return createAdmin("admin-" + UUID.randomUUID() + "@example.com");
    }

    public static WeeklyPlan createPlan(UUID userId, LocalDate weekStart, WeekStatus status) {
        WeeklyPlan plan = new WeeklyPlan();
        plan.setUserId(userId);
        plan.setWeekStartDate(weekStart);
        plan.setStatus(status);
        return plan;
    }

    public static WeeklyPlan createDraftPlan(UUID userId, LocalDate weekStart) {
        return createPlan(userId, weekStart, WeekStatus.draft);
    }

    public static WeeklyPlan createDraftPlan(UUID userId) {
        return createDraftPlan(userId, LocalDate.of(2026, 3, 16));
    }

    public static WeeklyCommit createCommit(UUID planId, String title, int priority) {
        WeeklyCommit commit = new WeeklyCommit();
        commit.setWeeklyPlanId(planId);
        commit.setTitle(title);
        commit.setPriority(priority);
        commit.setChessCategory(ChessCategory.operational);
        commit.setEffortSize(EffortSize.M);
        return commit;
    }

    public static WeeklyCommit createCommit(UUID planId, String title, int priority, UUID outcomeId) {
        WeeklyCommit commit = createCommit(planId, title, priority);
        commit.setOutcomeId(outcomeId);
        return commit;
    }

    public static RallyCry createRallyCry(String name, boolean active, int sortOrder) {
        RallyCry rc = new RallyCry();
        rc.setName(name);
        rc.setActive(active);
        rc.setSortOrder(sortOrder);
        return rc;
    }

    public static RallyCry createActiveRallyCry(String name) {
        return createRallyCry(name, true, 1);
    }

    public static DefiningObjective createDefiningObjective(UUID rallyCryId, String name, int sortOrder) {
        DefiningObjective dobj = new DefiningObjective();
        dobj.setRallyCryId(rallyCryId);
        dobj.setName(name);
        dobj.setSortOrder(sortOrder);
        return dobj;
    }

    public static Outcome createOutcome(UUID definingObjectiveId, String name, int sortOrder) {
        Outcome outcome = new Outcome();
        outcome.setDefiningObjectiveId(definingObjectiveId);
        outcome.setName(name);
        outcome.setSortOrder(sortOrder);
        return outcome;
    }

    public static PlanComment createComment(UUID planId, UUID authorId, String content) {
        PlanComment comment = new PlanComment();
        comment.setWeeklyPlanId(planId);
        comment.setAuthorId(authorId);
        comment.setContent(content);
        return comment;
    }
}
