package com.weeklycommit.service;

import com.weeklycommit.dto.response.WeekDiffResponse;
import com.weeklycommit.entity.*;
import com.weeklycommit.entity.enums.*;
import com.weeklycommit.repository.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
@ActiveProfiles("test")
@Transactional
class WeekDiffServiceTest {

    @Autowired private WeekDiffService weekDiffService;
    @Autowired private UserRepository userRepository;
    @Autowired private WeeklyPlanRepository weeklyPlanRepository;
    @Autowired private WeeklyCommitRepository weeklyCommitRepository;
    @Autowired private RallyCryRepository rallyCryRepository;
    @Autowired private DefiningObjectiveRepository definingObjectiveRepository;
    @Autowired private OutcomeRepository outcomeRepository;

    private User testUser;
    private Outcome testOutcome;
    private final LocalDate weekADate = LocalDate.of(2026, 3, 9);
    private final LocalDate weekBDate = LocalDate.of(2026, 3, 16);

    @BeforeEach
    void setUp() {
        testUser = new User();
        testUser.setEmail("diff-" + UUID.randomUUID() + "@example.com");
        testUser.setName("Diff Test User");
        testUser.setPasswordHash("hash");
        testUser.setRole(UserRole.member);
        testUser = userRepository.save(testUser);

        RallyCry rc = new RallyCry();
        rc.setName("RC");
        rc.setActive(true);
        rc = rallyCryRepository.save(rc);

        DefiningObjective dobj = new DefiningObjective();
        dobj.setRallyCryId(rc.getId());
        dobj.setName("DO");
        dobj = definingObjectiveRepository.save(dobj);

        testOutcome = new Outcome();
        testOutcome.setDefiningObjectiveId(dobj.getId());
        testOutcome.setName("Outcome");
        testOutcome = outcomeRepository.save(testOutcome);
    }

    @Test
    void diff_returnsEmptyWhenNeitherPlanExists() {
        WeekDiffResponse response = weekDiffService.diff(testUser.getId(), weekADate, weekBDate);

        assertThat(response).isNotNull();
        assertThat(response.weekA().commitCount()).isEqualTo(0);
        assertThat(response.weekB().commitCount()).isEqualTo(0);
        assertThat(response.added()).isEmpty();
        assertThat(response.removed()).isEmpty();
        assertThat(response.carriedForward()).isEmpty();
        assertThat(response.unchanged()).isEmpty();
    }

    @Test
    void diff_handlesOnlyWeekAExists() {
        WeeklyPlan planA = createPlan(weekADate, WeekStatus.reconciled);
        createCommit(planA, "Task A", ChessCategory.strategic, EffortSize.M, testOutcome, ReconciliationStatus.done, null);

        WeekDiffResponse response = weekDiffService.diff(testUser.getId(), weekADate, weekBDate);

        assertThat(response.weekA().commitCount()).isEqualTo(1);
        assertThat(response.weekB().commitCount()).isEqualTo(0);
        assertThat(response.removed()).hasSize(1);
        assertThat(response.removed().get(0).title()).isEqualTo("Task A");
        assertThat(response.added()).isEmpty();
    }

    @Test
    void diff_handlesOnlyWeekBExists() {
        WeeklyPlan planB = createPlan(weekBDate, WeekStatus.draft);
        createCommit(planB, "Task B", ChessCategory.operational, EffortSize.S, testOutcome, null, null);

        WeekDiffResponse response = weekDiffService.diff(testUser.getId(), weekADate, weekBDate);

        assertThat(response.weekA().commitCount()).isEqualTo(0);
        assertThat(response.weekB().commitCount()).isEqualTo(1);
        assertThat(response.added()).hasSize(1);
        assertThat(response.added().get(0).title()).isEqualTo("Task B");
        assertThat(response.removed()).isEmpty();
    }

    @Test
    void diff_detectsCarryForward() {
        WeeklyPlan planA = createPlan(weekADate, WeekStatus.reconciled);
        WeeklyCommit commitA = createCommit(planA, "Carry me", ChessCategory.strategic, EffortSize.L, testOutcome, ReconciliationStatus.not_done, null);

        WeeklyPlan planB = createPlan(weekBDate, WeekStatus.draft);
        createCommit(planB, "Carry me", ChessCategory.strategic, EffortSize.L, testOutcome, null, commitA.getId());

        WeekDiffResponse response = weekDiffService.diff(testUser.getId(), weekADate, weekBDate);

        assertThat(response.carriedForward()).hasSize(1);
        assertThat(response.carriedForward().get(0).title()).isEqualTo("Carry me");
        assertThat(response.added()).isEmpty();
        assertThat(response.removed()).isEmpty();
    }

    @Test
    void diff_detectsTitleMatchAsUnchanged() {
        WeeklyPlan planA = createPlan(weekADate, WeekStatus.reconciled);
        createCommit(planA, "Same task", ChessCategory.operational, EffortSize.M, testOutcome, ReconciliationStatus.done, null);

        WeeklyPlan planB = createPlan(weekBDate, WeekStatus.draft);
        createCommit(planB, "Same task", ChessCategory.operational, EffortSize.M, testOutcome, null, null);

        WeekDiffResponse response = weekDiffService.diff(testUser.getId(), weekADate, weekBDate);

        assertThat(response.unchanged()).hasSize(1);
        assertThat(response.unchanged().get(0).title()).isEqualTo("Same task");
        assertThat(response.added()).isEmpty();
        assertThat(response.removed()).isEmpty();
    }

    @Test
    void diff_classifiesAddedAndRemoved() {
        WeeklyPlan planA = createPlan(weekADate, WeekStatus.reconciled);
        createCommit(planA, "Old task", ChessCategory.strategic, EffortSize.S, testOutcome, ReconciliationStatus.done, null);

        WeeklyPlan planB = createPlan(weekBDate, WeekStatus.draft);
        createCommit(planB, "New task", ChessCategory.development, EffortSize.L, testOutcome, null, null);

        WeekDiffResponse response = weekDiffService.diff(testUser.getId(), weekADate, weekBDate);

        assertThat(response.removed()).hasSize(1);
        assertThat(response.removed().get(0).title()).isEqualTo("Old task");
        assertThat(response.added()).hasSize(1);
        assertThat(response.added().get(0).title()).isEqualTo("New task");
    }

    @Test
    void diff_computesMetrics() {
        WeeklyPlan planA = createPlan(weekADate, WeekStatus.reconciled);
        createCommit(planA, "Done", ChessCategory.strategic, EffortSize.S, testOutcome, ReconciliationStatus.done, null);
        createCommit(planA, "Not done", ChessCategory.operational, EffortSize.M, null, ReconciliationStatus.not_done, null);

        WeeklyPlan planB = createPlan(weekBDate, WeekStatus.draft);
        createCommit(planB, "New", ChessCategory.development, EffortSize.L, testOutcome, null, null);

        WeekDiffResponse response = weekDiffService.diff(testUser.getId(), weekADate, weekBDate);

        assertThat(response.metrics().weekA().completionPct()).isEqualTo(50);
        assertThat(response.metrics().weekA().alignmentPct()).isEqualTo(50);
        assertThat(response.metrics().weekA().effortBreakdown().small()).isEqualTo(1);
        assertThat(response.metrics().weekA().effortBreakdown().medium()).isEqualTo(1);

        assertThat(response.metrics().weekB().alignmentPct()).isEqualTo(100);
        assertThat(response.metrics().weekB().effortBreakdown().large()).isEqualTo(1);
    }

    private WeeklyPlan createPlan(LocalDate weekStart, WeekStatus status) {
        WeeklyPlan plan = new WeeklyPlan();
        plan.setUserId(testUser.getId());
        plan.setWeekStartDate(weekStart);
        plan.setStatus(status);
        return weeklyPlanRepository.save(plan);
    }

    private WeeklyCommit createCommit(WeeklyPlan plan, String title, ChessCategory category,
                                       EffortSize effort, Outcome outcome, ReconciliationStatus reconcStatus,
                                       UUID carriedForwardFromId) {
        WeeklyCommit commit = new WeeklyCommit();
        commit.setWeeklyPlanId(plan.getId());
        commit.setTitle(title);
        commit.setChessCategory(category);
        commit.setEffortSize(effort);
        commit.setPriority(1);
        if (outcome != null) {
            commit.setOutcomeId(outcome.getId());
        }
        commit.setReconciliationStatus(reconcStatus);
        commit.setCarriedForwardFromId(carriedForwardFromId);
        return weeklyCommitRepository.save(commit);
    }
}
