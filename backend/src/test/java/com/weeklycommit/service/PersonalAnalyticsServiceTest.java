package com.weeklycommit.service;

import com.weeklycommit.dto.response.PersonalAnalyticsResponse;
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
class PersonalAnalyticsServiceTest {

    @Autowired private PersonalAnalyticsService personalAnalyticsService;
    @Autowired private UserRepository userRepository;
    @Autowired private WeeklyPlanRepository weeklyPlanRepository;
    @Autowired private WeeklyCommitRepository weeklyCommitRepository;
    @Autowired private RallyCryRepository rallyCryRepository;
    @Autowired private DefiningObjectiveRepository definingObjectiveRepository;
    @Autowired private OutcomeRepository outcomeRepository;

    private User testUser;
    private Outcome outcomeA;
    private Outcome outcomeB;

    @BeforeEach
    void setUp() {
        testUser = new User();
        testUser.setEmail("analytics-" + UUID.randomUUID() + "@example.com");
        testUser.setName("Analytics User");
        testUser.setPasswordHash("hash");
        testUser.setRole(UserRole.member);
        testUser = userRepository.save(testUser);

        RallyCry rc = new RallyCry();
        rc.setName("Revenue Growth");
        rc.setActive(true);
        rc = rallyCryRepository.save(rc);

        DefiningObjective dobj = new DefiningObjective();
        dobj.setRallyCryId(rc.getId());
        dobj.setName("Platform Expansion");
        dobj = definingObjectiveRepository.save(dobj);

        outcomeA = new Outcome();
        outcomeA.setDefiningObjectiveId(dobj.getId());
        outcomeA.setName("Launch SSO by Q2");
        outcomeA = outcomeRepository.save(outcomeA);

        outcomeB = new Outcome();
        outcomeB.setDefiningObjectiveId(dobj.getId());
        outcomeB.setName("Onboard 5 clients");
        outcomeB = outcomeRepository.save(outcomeB);
    }

    @Test
    void getPersonalAnalytics_returnsEmptyForUserWithNoPlans() {
        PersonalAnalyticsResponse response = personalAnalyticsService.getPersonalAnalytics(testUser.getId());

        assertThat(response).isNotNull();
        assertThat(response.weeklyHistory()).isEmpty();
        assertThat(response.streakCount()).isEqualTo(0);
        assertThat(response.averageCompletion()).isEqualTo(0);
        assertThat(response.averageAlignment()).isEqualTo(0);
        assertThat(response.totalCommitsAllTime()).isEqualTo(0);
        assertThat(response.topOutcomes()).isEmpty();
        assertThat(response.focusTrend()).isEmpty();
    }

    @Test
    void getPersonalAnalytics_computesWeeklyHistoryCorrectly() {
        WeeklyPlan plan = createPlan(LocalDate.of(2026, 3, 16), WeekStatus.reconciled);
        createCommit(plan, "Task 1", ChessCategory.strategic, EffortSize.M, outcomeA, ReconciliationStatus.done);
        createCommit(plan, "Task 2", ChessCategory.operational, EffortSize.S, outcomeB, ReconciliationStatus.partial);
        createCommit(plan, "Task 3", ChessCategory.strategic, EffortSize.L, null, ReconciliationStatus.not_done);

        PersonalAnalyticsResponse response = personalAnalyticsService.getPersonalAnalytics(testUser.getId());

        assertThat(response.weeklyHistory()).hasSize(1);
        var week = response.weeklyHistory().get(0);
        assertThat(week.weekStartDate()).isEqualTo("2026-03-16");
        assertThat(week.commitCount()).isEqualTo(3);
        assertThat(week.completionPct()).isEqualTo(33); // 1/3 done
        assertThat(week.alignmentPct()).isEqualTo(67); // 2/3 with outcome
        assertThat(week.focusDistribution().strategic()).isEqualTo(2);
        assertThat(week.focusDistribution().operational()).isEqualTo(1);
        assertThat(week.focusDistribution().development()).isEqualTo(0);
    }

    @Test
    void getPersonalAnalytics_limitsHistoryTo12Weeks() {
        for (int i = 0; i < 15; i++) {
            WeeklyPlan plan = createPlan(LocalDate.of(2026, 1, 5).plusWeeks(i), WeekStatus.reconciled);
            createCommit(plan, "Task " + i, ChessCategory.operational, EffortSize.M, outcomeA, ReconciliationStatus.done);
        }

        PersonalAnalyticsResponse response = personalAnalyticsService.getPersonalAnalytics(testUser.getId());

        assertThat(response.weeklyHistory()).hasSize(12);
        assertThat(response.totalCommitsAllTime()).isEqualTo(15);
    }

    @Test
    void getPersonalAnalytics_calculatesStreakCorrectly() {
        // Create 3 consecutive weeks with >= 80% completion, then 1 with low completion
        for (int i = 0; i < 3; i++) {
            WeeklyPlan plan = createPlan(LocalDate.of(2026, 3, 2).plusWeeks(i), WeekStatus.reconciled);
            createCommit(plan, "Done " + i, ChessCategory.strategic, EffortSize.M, outcomeA, ReconciliationStatus.done);
        }
        // Week with low completion (oldest, so shouldn't break streak from most recent end)
        WeeklyPlan lowPlan = createPlan(LocalDate.of(2026, 2, 23), WeekStatus.reconciled);
        createCommit(lowPlan, "Not done", ChessCategory.operational, EffortSize.M, outcomeA, ReconciliationStatus.not_done);

        PersonalAnalyticsResponse response = personalAnalyticsService.getPersonalAnalytics(testUser.getId());

        assertThat(response.streakCount()).isEqualTo(3);
    }

    @Test
    void getPersonalAnalytics_computesAveragesAcrossReconciledPlans() {
        // Plan 1: 100% completion, 100% alignment
        WeeklyPlan plan1 = createPlan(LocalDate.of(2026, 3, 9), WeekStatus.reconciled);
        createCommit(plan1, "Done", ChessCategory.strategic, EffortSize.M, outcomeA, ReconciliationStatus.done);

        // Plan 2: 0% completion, 50% alignment
        WeeklyPlan plan2 = createPlan(LocalDate.of(2026, 3, 16), WeekStatus.reconciled);
        createCommit(plan2, "Not done 1", ChessCategory.operational, EffortSize.M, outcomeA, ReconciliationStatus.not_done);
        createCommit(plan2, "Not done 2", ChessCategory.development, EffortSize.S, null, ReconciliationStatus.not_done);

        // Draft plan should NOT be included in averages
        WeeklyPlan draftPlan = createPlan(LocalDate.of(2026, 3, 23), WeekStatus.draft);
        createCommit(draftPlan, "Draft task", ChessCategory.strategic, EffortSize.M, outcomeA, null);

        PersonalAnalyticsResponse response = personalAnalyticsService.getPersonalAnalytics(testUser.getId());

        assertThat(response.averageCompletion()).isEqualTo(50); // avg of 100% and 0%
        assertThat(response.averageAlignment()).isEqualTo(75); // avg of 100% and 50%
    }

    @Test
    void getPersonalAnalytics_returnsTopOutcomes() {
        WeeklyPlan plan = createPlan(LocalDate.of(2026, 3, 16), WeekStatus.reconciled);
        createCommit(plan, "A1", ChessCategory.strategic, EffortSize.M, outcomeA, ReconciliationStatus.done);
        createCommit(plan, "A2", ChessCategory.strategic, EffortSize.M, outcomeA, ReconciliationStatus.done);
        createCommit(plan, "B1", ChessCategory.operational, EffortSize.M, outcomeB, ReconciliationStatus.done);

        PersonalAnalyticsResponse response = personalAnalyticsService.getPersonalAnalytics(testUser.getId());

        assertThat(response.topOutcomes()).isNotEmpty();
        assertThat(response.topOutcomes().get(0).outcomeName()).isEqualTo("Launch SSO by Q2");
        assertThat(response.topOutcomes().get(0).count()).isEqualTo(2);
    }

    @Test
    void getPersonalAnalytics_returnsFocusTrend() {
        for (int i = 0; i < 4; i++) {
            WeeklyPlan plan = createPlan(LocalDate.of(2026, 3, 2).plusWeeks(i), WeekStatus.reconciled);
            createCommit(plan, "Strat", ChessCategory.strategic, EffortSize.M, outcomeA, ReconciliationStatus.done);
            createCommit(plan, "Ops", ChessCategory.operational, EffortSize.M, outcomeB, ReconciliationStatus.done);
        }

        PersonalAnalyticsResponse response = personalAnalyticsService.getPersonalAnalytics(testUser.getId());

        assertThat(response.focusTrend()).hasSize(4);
        var entry = response.focusTrend().get(0);
        assertThat(entry.strategicPct()).isEqualTo(50);
        assertThat(entry.operationalPct()).isEqualTo(50);
        assertThat(entry.developmentPct()).isEqualTo(0);
    }

    private WeeklyPlan createPlan(LocalDate weekStart, WeekStatus status) {
        WeeklyPlan plan = new WeeklyPlan();
        plan.setUserId(testUser.getId());
        plan.setWeekStartDate(weekStart);
        plan.setStatus(status);
        return weeklyPlanRepository.save(plan);
    }

    private WeeklyCommit createCommit(WeeklyPlan plan, String title, ChessCategory category,
                                       EffortSize effort, Outcome outcome, ReconciliationStatus reconcStatus) {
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
        return weeklyCommitRepository.save(commit);
    }
}
