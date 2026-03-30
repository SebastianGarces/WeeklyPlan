package com.weeklycommit.service;

import com.weeklycommit.dto.request.CreateCommitRequest;
import com.weeklycommit.dto.request.ReconcileCommitRequest;
import com.weeklycommit.dto.request.UpdateCommitRequest;
import com.weeklycommit.entity.*;
import com.weeklycommit.entity.enums.*;
import com.weeklycommit.exception.BadRequestException;
import com.weeklycommit.exception.ForbiddenException;
import com.weeklycommit.repository.*;
import com.weeklycommit.test.TestDataFactory;
import jakarta.persistence.EntityManager;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.*;

@SpringBootTest
@ActiveProfiles("test")
@Transactional
class WeeklyCommitServiceTest {

    @Autowired private WeeklyCommitService commitService;
    @Autowired private WeeklyPlanService planService;
    @Autowired private UserRepository userRepository;
    @Autowired private WeeklyPlanRepository weeklyPlanRepository;
    @Autowired private WeeklyCommitRepository weeklyCommitRepository;
    @Autowired private RallyCryRepository rallyCryRepository;
    @Autowired private DefiningObjectiveRepository definingObjectiveRepository;
    @Autowired private OutcomeRepository outcomeRepository;
    @Autowired private EntityManager em;

    private User testUser;
    private WeeklyPlan draftPlan;
    private Outcome testOutcome;
    private final LocalDate weekStart = LocalDate.of(2026, 3, 16);

    @BeforeEach
    void setUp() {
        testUser = TestDataFactory.createMember();
        testUser = userRepository.save(testUser);

        draftPlan = TestDataFactory.createDraftPlan(testUser.getId(), weekStart);
        draftPlan = weeklyPlanRepository.save(draftPlan);

        RallyCry rc = TestDataFactory.createActiveRallyCry("Test RC");
        rc = rallyCryRepository.save(rc);

        DefiningObjective dobj = TestDataFactory.createDefiningObjective(rc.getId(), "Test DO", 1);
        dobj = definingObjectiveRepository.save(dobj);

        testOutcome = TestDataFactory.createOutcome(dobj.getId(), "Test Outcome", 1);
        testOutcome = outcomeRepository.save(testOutcome);
    }

    @Test
    void createCommit_setsCorrectPriority_autoIncrement() {
        var request1 = new CreateCommitRequest(draftPlan.getId(), "First", null, testOutcome.getId(), null, null);
        WeeklyCommit c1 = commitService.createCommit(request1, testUser.getId());

        var request2 = new CreateCommitRequest(draftPlan.getId(), "Second", null, testOutcome.getId(), null, null);
        WeeklyCommit c2 = commitService.createCommit(request2, testUser.getId());

        assertThat(c1.getPriority()).isEqualTo(1);
        assertThat(c2.getPriority()).isEqualTo(2);
    }

    @Test
    void createCommit_rejectsForeignUser() {
        UUID foreignId = UUID.randomUUID();
        var request = new CreateCommitRequest(draftPlan.getId(), "Task", null, testOutcome.getId(), null, null);

        assertThatThrownBy(() -> commitService.createCommit(request, foreignId))
                .isInstanceOf(ForbiddenException.class);
    }

    @Test
    void createCommit_rejectsNonDraftPlan() {
        draftPlan.setStatus(WeekStatus.locked);
        weeklyPlanRepository.save(draftPlan);
        em.flush();
        em.clear();

        var request = new CreateCommitRequest(draftPlan.getId(), "Task", null, testOutcome.getId(), null, null);

        assertThatThrownBy(() -> commitService.createCommit(request, testUser.getId()))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("DRAFT");
    }

    @Test
    void updateCommit_updatesOnlyProvidedFields() {
        var createReq = new CreateCommitRequest(draftPlan.getId(), "Original", "desc", testOutcome.getId(), null, null);
        WeeklyCommit commit = commitService.createCommit(createReq, testUser.getId());

        var updateReq = new UpdateCommitRequest("Updated Title", null, null, null, null, null);
        WeeklyCommit updated = commitService.updateCommit(commit.getId(), updateReq, testUser.getId());

        assertThat(updated.getTitle()).isEqualTo("Updated Title");
        assertThat(updated.getDescription()).isEqualTo("desc");
    }

    @Test
    void updateCommit_rejectsForeignUser() {
        var createReq = new CreateCommitRequest(draftPlan.getId(), "Task", null, testOutcome.getId(), null, null);
        WeeklyCommit commit = commitService.createCommit(createReq, testUser.getId());

        UUID foreignId = UUID.randomUUID();
        var updateReq = new UpdateCommitRequest("New", null, null, null, null, null);

        assertThatThrownBy(() -> commitService.updateCommit(commit.getId(), updateReq, foreignId))
                .isInstanceOf(ForbiddenException.class);
    }

    @Test
    void updateCommit_rejectsNonDraftPlan() {
        var createReq = new CreateCommitRequest(draftPlan.getId(), "Task", null, testOutcome.getId(), null, null);
        WeeklyCommit commit = commitService.createCommit(createReq, testUser.getId());

        draftPlan.setStatus(WeekStatus.locked);
        weeklyPlanRepository.save(draftPlan);
        em.flush();
        em.clear();

        var updateReq = new UpdateCommitRequest("New", null, null, null, null, null);

        assertThatThrownBy(() -> commitService.updateCommit(commit.getId(), updateReq, testUser.getId()))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("DRAFT");
    }

    @Test
    void deleteCommit_removesCommit() {
        var createReq = new CreateCommitRequest(draftPlan.getId(), "To delete", null, testOutcome.getId(), null, null);
        WeeklyCommit commit = commitService.createCommit(createReq, testUser.getId());

        commitService.deleteCommit(commit.getId(), testUser.getId());

        assertThat(weeklyCommitRepository.findById(commit.getId())).isEmpty();
    }

    @Test
    void deleteCommit_rejectsForeignUser() {
        var createReq = new CreateCommitRequest(draftPlan.getId(), "Task", null, testOutcome.getId(), null, null);
        WeeklyCommit commit = commitService.createCommit(createReq, testUser.getId());

        UUID foreignId = UUID.randomUUID();

        assertThatThrownBy(() -> commitService.deleteCommit(commit.getId(), foreignId))
                .isInstanceOf(ForbiddenException.class);
    }

    @Test
    void reorderCommits_updatesPrioritiesCorrectly() {
        var req1 = new CreateCommitRequest(draftPlan.getId(), "A", null, testOutcome.getId(), null, null);
        var req2 = new CreateCommitRequest(draftPlan.getId(), "B", null, testOutcome.getId(), null, null);
        var req3 = new CreateCommitRequest(draftPlan.getId(), "C", null, testOutcome.getId(), null, null);

        WeeklyCommit c1 = commitService.createCommit(req1, testUser.getId());
        WeeklyCommit c2 = commitService.createCommit(req2, testUser.getId());
        WeeklyCommit c3 = commitService.createCommit(req3, testUser.getId());

        // Reverse order
        commitService.reorderCommits(draftPlan.getId(), List.of(c3.getId(), c2.getId(), c1.getId()), testUser.getId());

        em.flush();
        em.clear();

        WeeklyCommit refreshed1 = weeklyCommitRepository.findById(c1.getId()).orElseThrow();
        WeeklyCommit refreshed2 = weeklyCommitRepository.findById(c2.getId()).orElseThrow();
        WeeklyCommit refreshed3 = weeklyCommitRepository.findById(c3.getId()).orElseThrow();

        assertThat(refreshed3.getPriority()).isEqualTo(1);
        assertThat(refreshed2.getPriority()).isEqualTo(2);
        assertThat(refreshed1.getPriority()).isEqualTo(3);
    }

    @Test
    void reconcileCommit_setsStatusAndNotes() {
        var createReq = new CreateCommitRequest(draftPlan.getId(), "Recon task", null, testOutcome.getId(), null, null);
        WeeklyCommit commit = commitService.createCommit(createReq, testUser.getId());

        draftPlan.setStatus(WeekStatus.reconciling);
        weeklyPlanRepository.save(draftPlan);
        em.flush();
        em.clear();

        var reconReq = new ReconcileCommitRequest("done", "Great work", null);
        WeeklyCommit reconciled = commitService.reconcileCommit(commit.getId(), reconReq, testUser.getId());

        assertThat(reconciled.getReconciliationStatus()).isEqualTo(ReconciliationStatus.done);
        assertThat(reconciled.getReconciliationNotes()).isEqualTo("Great work");
    }

    @Test
    void reconcileCommit_setsCarryForwardFlag() {
        var createReq = new CreateCommitRequest(draftPlan.getId(), "Carry task", null, testOutcome.getId(), null, null);
        WeeklyCommit commit = commitService.createCommit(createReq, testUser.getId());

        draftPlan.setStatus(WeekStatus.reconciling);
        weeklyPlanRepository.save(draftPlan);
        em.flush();
        em.clear();

        var reconReq = new ReconcileCommitRequest("not_done", "Need more time", true);
        WeeklyCommit reconciled = commitService.reconcileCommit(commit.getId(), reconReq, testUser.getId());

        assertThat(reconciled.isCarryForward()).isTrue();
        assertThat(reconciled.getReconciliationStatus()).isEqualTo(ReconciliationStatus.not_done);
    }

    @Test
    void reconcileCommit_rejectsNonReconcilingPlan() {
        var createReq = new CreateCommitRequest(draftPlan.getId(), "Task", null, testOutcome.getId(), null, null);
        WeeklyCommit commit = commitService.createCommit(createReq, testUser.getId());

        var reconReq = new ReconcileCommitRequest("done", null, null);

        assertThatThrownBy(() -> commitService.reconcileCommit(commit.getId(), reconReq, testUser.getId()))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("RECONCILING");
    }

    @Test
    void createCommit_setsChessCategoryAndEffortSize() {
        var request = new CreateCommitRequest(draftPlan.getId(), "Strategic task", null, testOutcome.getId(), "strategic", "L");
        WeeklyCommit commit = commitService.createCommit(request, testUser.getId());

        assertThat(commit.getChessCategory()).isEqualTo(ChessCategory.strategic);
        assertThat(commit.getEffortSize()).isEqualTo(EffortSize.L);
    }

    @Test
    void updateCommit_updatesChessCategoryAndEffortSize() {
        var createReq = new CreateCommitRequest(draftPlan.getId(), "Task", null, testOutcome.getId(), null, null);
        WeeklyCommit commit = commitService.createCommit(createReq, testUser.getId());

        var updateReq = new UpdateCommitRequest(null, null, null, "strategic", null, "L");
        WeeklyCommit updated = commitService.updateCommit(commit.getId(), updateReq, testUser.getId());

        assertThat(updated.getChessCategory()).isEqualTo(ChessCategory.strategic);
        assertThat(updated.getEffortSize()).isEqualTo(EffortSize.L);
    }
}
