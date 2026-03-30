package com.weeklycommit.service;

import com.weeklycommit.entity.*;
import com.weeklycommit.entity.enums.*;
import com.weeklycommit.exception.BadRequestException;
import com.weeklycommit.exception.ForbiddenException;
import com.weeklycommit.repository.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import jakarta.persistence.EntityManager;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.UUID;

import static org.assertj.core.api.Assertions.*;

@SpringBootTest
@ActiveProfiles("test")
@Transactional
class WeeklyPlanServiceTest {

    @Autowired private WeeklyPlanService planService;
    @Autowired private UserRepository userRepository;
    @Autowired private WeeklyPlanRepository weeklyPlanRepository;
    @Autowired private WeeklyCommitRepository weeklyCommitRepository;
    @Autowired private OutcomeRepository outcomeRepository;
    @Autowired private DefiningObjectiveRepository definingObjectiveRepository;
    @Autowired private RallyCryRepository rallyCryRepository;
    @Autowired private EntityManager em;

    private User testUser;
    private Outcome testOutcome;
    private final LocalDate weekStart = LocalDate.of(2026, 3, 16);

    @BeforeEach
    void setUp() {
        testUser = new User();
        testUser.setEmail("test-" + UUID.randomUUID() + "@example.com");
        testUser.setName("Test User");
        testUser.setPasswordHash("hash");
        testUser.setRole(UserRole.member);
        testUser = userRepository.save(testUser);

        RallyCry rc = new RallyCry();
        rc.setName("Test RC");
        rc.setActive(true);
        rc = rallyCryRepository.save(rc);

        DefiningObjective dobj = new DefiningObjective();
        dobj.setRallyCryId(rc.getId());
        dobj.setName("Test DO");
        dobj = definingObjectiveRepository.save(dobj);

        testOutcome = new Outcome();
        testOutcome.setDefiningObjectiveId(dobj.getId());
        testOutcome.setName("Test Outcome");
        testOutcome = outcomeRepository.save(testOutcome);
    }

    @Test
    void getOrCreateWeeklyPlan_createsNewDraftPlan() {
        WeeklyPlan plan = planService.getOrCreateWeeklyPlan(testUser.getId(), weekStart);

        assertThat(plan).isNotNull();
        assertThat(plan.getStatus()).isEqualTo(WeekStatus.draft);
        assertThat(plan.getWeekStartDate()).isEqualTo(weekStart);
    }

    @Test
    void getOrCreateWeeklyPlan_returnsExistingPlan() {
        WeeklyPlan first = planService.getOrCreateWeeklyPlan(testUser.getId(), weekStart);
        WeeklyPlan second = planService.getOrCreateWeeklyPlan(testUser.getId(), weekStart);

        assertThat(second.getId()).isEqualTo(first.getId());
    }

    @Test
    void lockWeeklyPlan_transitionsDraftToLocked() {
        WeeklyPlan plan = planService.getOrCreateWeeklyPlan(testUser.getId(), weekStart);

        WeeklyCommit commit = new WeeklyCommit();
        commit.setWeeklyPlanId(plan.getId());
        commit.setTitle("Task 1");
        commit.setPriority(1);
        commit.setOutcomeId(testOutcome.getId());
        weeklyCommitRepository.save(commit);
        em.flush();
        em.clear();

        WeeklyPlan locked = planService.lockWeeklyPlan(plan.getId(), testUser.getId());
        assertThat(locked.getStatus()).isEqualTo(WeekStatus.locked);
        assertThat(locked.getLockedAt()).isNotNull();
    }

    @Test
    void lockWeeklyPlan_rejectsEmptyPlan() {
        WeeklyPlan plan = planService.getOrCreateWeeklyPlan(testUser.getId(), weekStart);

        assertThatThrownBy(() -> planService.lockWeeklyPlan(plan.getId(), testUser.getId()))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("at least 1 commit");
    }

    @Test
    void lockWeeklyPlan_rejectsForeignUser() {
        WeeklyPlan plan = planService.getOrCreateWeeklyPlan(testUser.getId(), weekStart);
        UUID foreignId = UUID.randomUUID();

        assertThatThrownBy(() -> planService.lockWeeklyPlan(plan.getId(), foreignId))
                .isInstanceOf(ForbiddenException.class);
    }

    @Test
    void finalizeReconciliation_carriesForwardCommits() {
        WeeklyPlan plan = planService.getOrCreateWeeklyPlan(testUser.getId(), weekStart);

        WeeklyCommit c1 = new WeeklyCommit();
        c1.setWeeklyPlanId(plan.getId());
        c1.setTitle("Done task");
        c1.setPriority(1);
        c1.setOutcomeId(testOutcome.getId());
        c1.setReconciliationStatus(ReconciliationStatus.done);
        weeklyCommitRepository.save(c1);

        WeeklyCommit c2 = new WeeklyCommit();
        c2.setWeeklyPlanId(plan.getId());
        c2.setTitle("Carry forward task");
        c2.setPriority(2);
        c2.setOutcomeId(testOutcome.getId());
        c2.setReconciliationStatus(ReconciliationStatus.not_done);
        c2.setCarryForward(true);
        weeklyCommitRepository.save(c2);

        // Transition to reconciling state
        plan.setStatus(WeekStatus.reconciling);
        weeklyPlanRepository.save(plan);
        em.flush();
        em.clear();

        WeeklyPlan reconciled = planService.finalizeReconciliation(plan.getId(), testUser.getId());
        assertThat(reconciled.getStatus()).isEqualTo(WeekStatus.reconciled);
        assertThat(reconciled.getReconciledAt()).isNotNull();

        // Check next week's plan was created with carried-forward commit
        LocalDate nextWeek = weekStart.plusDays(7);
        var nextPlan = weeklyPlanRepository.findByUserIdAndWeekStartDate(testUser.getId(), nextWeek);
        assertThat(nextPlan).isPresent();

        var nextCommits = weeklyCommitRepository.findByWeeklyPlanId(nextPlan.get().getId());
        assertThat(nextCommits).hasSize(1);
        assertThat(nextCommits.get(0).getTitle()).isEqualTo("Carry forward task");
        assertThat(nextCommits.get(0).getCarriedForwardFromId()).isEqualTo(c2.getId());
    }

    @Test
    void finalizeReconciliation_setsCarryForwardCountOnCarriedCommit() {
        WeeklyPlan plan = planService.getOrCreateWeeklyPlan(testUser.getId(), weekStart);

        WeeklyCommit c1 = new WeeklyCommit();
        c1.setWeeklyPlanId(plan.getId());
        c1.setTitle("Carry me");
        c1.setPriority(1);
        c1.setOutcomeId(testOutcome.getId());
        c1.setReconciliationStatus(ReconciliationStatus.not_done);
        c1.setCarryForward(true);
        weeklyCommitRepository.save(c1);

        plan.setStatus(WeekStatus.reconciling);
        weeklyPlanRepository.save(plan);
        em.flush();
        em.clear();

        planService.finalizeReconciliation(plan.getId(), testUser.getId());

        LocalDate nextWeek = weekStart.plusDays(7);
        var nextPlan = weeklyPlanRepository.findByUserIdAndWeekStartDate(testUser.getId(), nextWeek);
        assertThat(nextPlan).isPresent();

        var nextCommits = weeklyCommitRepository.findByWeeklyPlanId(nextPlan.get().getId());
        assertThat(nextCommits).hasSize(1);
        assertThat(nextCommits.get(0).getCarryForwardCount()).isEqualTo(1);
    }

    @Test
    void finalizeReconciliation_incrementsCarryForwardCountOnMultiHopCarry() {
        // Week 1: create plan with a commit that gets carried forward
        WeeklyPlan plan1 = planService.getOrCreateWeeklyPlan(testUser.getId(), weekStart);

        WeeklyCommit c1 = new WeeklyCommit();
        c1.setWeeklyPlanId(plan1.getId());
        c1.setTitle("Multi-hop carry");
        c1.setPriority(1);
        c1.setOutcomeId(testOutcome.getId());
        c1.setReconciliationStatus(ReconciliationStatus.not_done);
        c1.setCarryForward(true);
        weeklyCommitRepository.save(c1);

        plan1.setStatus(WeekStatus.reconciling);
        weeklyPlanRepository.save(plan1);
        em.flush();
        em.clear();

        // First carry forward (count should become 1)
        planService.finalizeReconciliation(plan1.getId(), testUser.getId());

        LocalDate week2Start = weekStart.plusDays(7);
        var plan2 = weeklyPlanRepository.findByUserIdAndWeekStartDate(testUser.getId(), week2Start).orElseThrow();

        var week2Commits = weeklyCommitRepository.findByWeeklyPlanId(plan2.getId());
        assertThat(week2Commits).hasSize(1);
        WeeklyCommit carriedOnce = week2Commits.get(0);
        assertThat(carriedOnce.getCarryForwardCount()).isEqualTo(1);

        // Now mark that commit as not done again and carry forward again
        carriedOnce.setReconciliationStatus(ReconciliationStatus.not_done);
        carriedOnce.setCarryForward(true);
        weeklyCommitRepository.save(carriedOnce);

        plan2.setStatus(WeekStatus.reconciling);
        weeklyPlanRepository.save(plan2);
        em.flush();
        em.clear();

        // Second carry forward (count should become 2)
        planService.finalizeReconciliation(plan2.getId(), testUser.getId());

        LocalDate week3Start = weekStart.plusDays(14);
        var plan3 = weeklyPlanRepository.findByUserIdAndWeekStartDate(testUser.getId(), week3Start).orElseThrow();
        var week3Commits = weeklyCommitRepository.findByWeeklyPlanId(plan3.getId());
        assertThat(week3Commits).hasSize(1);
        assertThat(week3Commits.get(0).getCarryForwardCount()).isEqualTo(2);
    }

    @Test
    void finalizeReconciliation_rejectsIfNotAllReconciled() {
        WeeklyPlan plan = planService.getOrCreateWeeklyPlan(testUser.getId(), weekStart);

        WeeklyCommit c1 = new WeeklyCommit();
        c1.setWeeklyPlanId(plan.getId());
        c1.setTitle("Not reconciled");
        c1.setPriority(1);
        c1.setOutcomeId(testOutcome.getId());
        weeklyCommitRepository.save(c1);

        plan.setStatus(WeekStatus.reconciling);
        weeklyPlanRepository.save(plan);
        em.flush();
        em.clear();

        UUID planId = plan.getId();
        UUID userId = testUser.getId();
        assertThatThrownBy(() -> planService.finalizeReconciliation(planId, userId))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("All commits must be reconciled");
    }
}
