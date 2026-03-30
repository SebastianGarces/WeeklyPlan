package com.weeklycommit.repository;

import com.weeklycommit.entity.*;
import com.weeklycommit.entity.enums.*;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.boot.test.autoconfigure.orm.jpa.TestEntityManager;
import org.springframework.test.context.ActiveProfiles;

import java.time.LocalDate;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;

@DataJpaTest
@ActiveProfiles("test")
class EntityMappingTest {

    @Autowired
    private TestEntityManager em;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RallyCryRepository rallyCryRepository;

    @Autowired
    private WeeklyPlanRepository weeklyPlanRepository;

    @Autowired
    private WeeklyCommitRepository weeklyCommitRepository;

    @Autowired
    private PlanCommentRepository planCommentRepository;

    @Test
    void userCrudWorks() {
        User user = new User();
        user.setEmail("test@example.com");
        user.setName("Test User");
        user.setPasswordHash("$2a$10$hashedpassword");
        user.setRole(UserRole.member);

        User saved = userRepository.save(user);
        em.flush();
        em.clear();

        Optional<User> found = userRepository.findByEmail("test@example.com");
        assertThat(found).isPresent();
        assertThat(found.get().getName()).isEqualTo("Test User");
        assertThat(found.get().getRole()).isEqualTo(UserRole.member);
        assertThat(found.get().getId()).isEqualTo(saved.getId());
    }

    @Test
    void managerRelationshipWorks() {
        User manager = new User();
        manager.setEmail("manager@example.com");
        manager.setName("Manager");
        manager.setPasswordHash("hash");
        manager.setRole(UserRole.manager);
        em.persistAndFlush(manager);

        User member = new User();
        member.setEmail("member@example.com");
        member.setName("Member");
        member.setPasswordHash("hash");
        member.setRole(UserRole.member);
        member.setManagerId(manager.getId());
        em.persistAndFlush(member);
        em.clear();

        var reports = userRepository.findByManagerId(manager.getId());
        assertThat(reports).hasSize(1);
        assertThat(reports.get(0).getName()).isEqualTo("Member");
    }

    @Test
    void rcdoHierarchyWorks() {
        RallyCry rc = new RallyCry();
        rc.setName("Revenue Growth");
        rc.setActive(true);
        rc.setSortOrder(1);
        em.persistAndFlush(rc);

        DefiningObjective dobj = new DefiningObjective();
        dobj.setRallyCryId(rc.getId());
        dobj.setName("Platform Expansion");
        dobj.setSortOrder(1);
        em.persistAndFlush(dobj);

        Outcome outcome = new Outcome();
        outcome.setDefiningObjectiveId(dobj.getId());
        outcome.setName("Launch SSO by Q2");
        outcome.setSortOrder(1);
        em.persistAndFlush(outcome);
        em.clear();

        var activeRcs = rallyCryRepository.findByIsActiveTrueOrderBySortOrderAsc();
        assertThat(activeRcs).hasSize(1);
        assertThat(activeRcs.get(0).getDefiningObjectives()).hasSize(1);
        var firstDo = activeRcs.get(0).getDefiningObjectives().iterator().next();
        assertThat(firstDo.getOutcomes()).hasSize(1);
    }

    @Test
    void weeklyPlanWithCommitsWorks() {
        User user = new User();
        user.setEmail("plan@example.com");
        user.setName("Plan User");
        user.setPasswordHash("hash");
        em.persistAndFlush(user);

        WeeklyPlan plan = new WeeklyPlan();
        plan.setUserId(user.getId());
        plan.setWeekStartDate(LocalDate.of(2026, 3, 16));
        plan.setStatus(WeekStatus.draft);
        em.persistAndFlush(plan);

        WeeklyCommit commit = new WeeklyCommit();
        commit.setWeeklyPlanId(plan.getId());
        commit.setTitle("Task 1");
        commit.setChessCategory(ChessCategory.operational);
        commit.setEffortSize(EffortSize.M);
        commit.setPriority(1);
        em.persistAndFlush(commit);
        em.clear();

        var found = weeklyPlanRepository.findByIdWithCommits(plan.getId());
        assertThat(found).isPresent();
        assertThat(found.get().getCommits()).hasSize(1);
        assertThat(found.get().getCommits().get(0).getTitle()).isEqualTo("Task 1");
        assertThat(found.get().getStatus()).isEqualTo(WeekStatus.draft);
    }

    @Test
    void planCommentWithAuthorWorks() {
        User user = new User();
        user.setEmail("comment@example.com");
        user.setName("Commenter");
        user.setPasswordHash("hash");
        em.persistAndFlush(user);

        WeeklyPlan plan = new WeeklyPlan();
        plan.setUserId(user.getId());
        plan.setWeekStartDate(LocalDate.of(2026, 3, 16));
        plan.setStatus(WeekStatus.draft);
        em.persistAndFlush(plan);

        PlanComment comment = new PlanComment();
        comment.setWeeklyPlanId(plan.getId());
        comment.setAuthorId(user.getId());
        comment.setContent("Great progress this week!");
        em.persistAndFlush(comment);
        em.clear();

        var comments = planCommentRepository.findByWeeklyPlanIdWithAuthor(plan.getId());
        assertThat(comments).hasSize(1);
        assertThat(comments.get(0).getContent()).isEqualTo("Great progress this week!");
        assertThat(comments.get(0).getAuthor().getName()).isEqualTo("Commenter");
    }

    @Test
    void commitReconciliationFieldsWork() {
        User user = new User();
        user.setEmail("recon@example.com");
        user.setName("Recon User");
        user.setPasswordHash("hash");
        em.persistAndFlush(user);

        WeeklyPlan plan = new WeeklyPlan();
        plan.setUserId(user.getId());
        plan.setWeekStartDate(LocalDate.of(2026, 3, 16));
        plan.setStatus(WeekStatus.reconciling);
        em.persistAndFlush(plan);

        WeeklyCommit commit = new WeeklyCommit();
        commit.setWeeklyPlanId(plan.getId());
        commit.setTitle("Reconcile me");
        commit.setPriority(1);
        commit.setReconciliationStatus(ReconciliationStatus.partial);
        commit.setReconciliationNotes("In progress");
        commit.setCarryForward(true);
        em.persistAndFlush(commit);
        em.clear();

        var found = weeklyCommitRepository.findById(commit.getId());
        assertThat(found).isPresent();
        assertThat(found.get().getReconciliationStatus()).isEqualTo(ReconciliationStatus.partial);
        assertThat(found.get().isCarryForward()).isTrue();
        assertThat(found.get().getReconciliationNotes()).isEqualTo("In progress");
    }

    @Test
    void effortSizeAndChessCategoryEnumsWork() {
        User user = new User();
        user.setEmail("enums@example.com");
        user.setName("Enum User");
        user.setPasswordHash("hash");
        em.persistAndFlush(user);

        WeeklyPlan plan = new WeeklyPlan();
        plan.setUserId(user.getId());
        plan.setWeekStartDate(LocalDate.of(2026, 3, 16));
        em.persistAndFlush(plan);

        WeeklyCommit commit = new WeeklyCommit();
        commit.setWeeklyPlanId(plan.getId());
        commit.setTitle("Strategic large task");
        commit.setPriority(1);
        commit.setChessCategory(ChessCategory.strategic);
        commit.setEffortSize(EffortSize.L);
        em.persistAndFlush(commit);
        em.clear();

        var found = weeklyCommitRepository.findById(commit.getId()).orElseThrow();
        assertThat(found.getChessCategory()).isEqualTo(ChessCategory.strategic);
        assertThat(found.getEffortSize()).isEqualTo(EffortSize.L);
    }
}
