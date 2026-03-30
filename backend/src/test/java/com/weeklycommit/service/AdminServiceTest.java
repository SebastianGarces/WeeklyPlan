package com.weeklycommit.service;

import com.weeklycommit.dto.request.*;
import com.weeklycommit.entity.*;
import com.weeklycommit.entity.enums.*;
import com.weeklycommit.exception.ResourceNotFoundException;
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
import java.util.Map;
import java.util.UUID;

import static org.assertj.core.api.Assertions.*;

@SpringBootTest
@ActiveProfiles("test")
@Transactional
class AdminServiceTest {

    @Autowired private AdminService adminService;
    @Autowired private RallyCryRepository rallyCryRepository;
    @Autowired private DefiningObjectiveRepository definingObjectiveRepository;
    @Autowired private OutcomeRepository outcomeRepository;
    @Autowired private WeeklyCommitRepository weeklyCommitRepository;
    @Autowired private WeeklyPlanRepository weeklyPlanRepository;
    @Autowired private UserRepository userRepository;
    @Autowired private EntityManager em;

    @BeforeEach
    void setUp() {
        weeklyCommitRepository.deleteAll();
        weeklyPlanRepository.deleteAll();
        outcomeRepository.deleteAll();
        definingObjectiveRepository.deleteAll();
        rallyCryRepository.deleteAll();
        em.flush();
        em.clear();
    }

    @Test
    void createRallyCry_assignsAutoIncrementedSortOrder() {
        RallyCry rc1 = adminService.createRallyCry(new CreateRallyCryRequest("First", null));
        RallyCry rc2 = adminService.createRallyCry(new CreateRallyCryRequest("Second", null));

        assertThat(rc1.getSortOrder()).isEqualTo(1);
        assertThat(rc2.getSortOrder()).isEqualTo(2);
    }

    @Test
    void updateRallyCry_updatesOnlyProvidedFields() {
        RallyCry rc = adminService.createRallyCry(new CreateRallyCryRequest("Original", "Original desc"));

        adminService.updateRallyCry(rc.getId(), new UpdateRallyCryRequest("Updated", null, null, null));

        em.flush();
        em.clear();

        RallyCry updated = rallyCryRepository.findById(rc.getId()).orElseThrow();
        assertThat(updated.getName()).isEqualTo("Updated");
        assertThat(updated.getDescription()).isEqualTo("Original desc");
    }

    @Test
    void deleteRallyCry_removesEntity() {
        RallyCry rc = adminService.createRallyCry(new CreateRallyCryRequest("To Delete", null));

        adminService.deleteRallyCry(rc.getId());

        assertThat(rallyCryRepository.findById(rc.getId())).isEmpty();
    }

    @Test
    void deleteRallyCry_cascadesToChildren() {
        RallyCry rc = adminService.createRallyCry(new CreateRallyCryRequest("Parent", null));

        DefiningObjective dobj = adminService.createDefiningObjective(
                new CreateDefiningObjectiveRequest(rc.getId(), "Child DO", null));

        Outcome outcome = adminService.createOutcome(
                new CreateOutcomeRequest(dobj.getId(), "Child Outcome", null));

        em.flush();
        em.clear();

        adminService.deleteRallyCry(rc.getId());
        em.flush();
        em.clear();

        assertThat(rallyCryRepository.findById(rc.getId())).isEmpty();
        assertThat(definingObjectiveRepository.findById(dobj.getId())).isEmpty();
        assertThat(outcomeRepository.findById(outcome.getId())).isEmpty();
    }

    @Test
    void reorderRallyCries_updatesSortOrders() {
        RallyCry rc1 = adminService.createRallyCry(new CreateRallyCryRequest("Alpha", null));
        RallyCry rc2 = adminService.createRallyCry(new CreateRallyCryRequest("Beta", null));
        RallyCry rc3 = adminService.createRallyCry(new CreateRallyCryRequest("Gamma", null));

        // Reverse order
        adminService.reorderRallyCries(List.of(rc3.getId(), rc2.getId(), rc1.getId()));
        em.flush();
        em.clear();

        assertThat(rallyCryRepository.findById(rc3.getId()).orElseThrow().getSortOrder()).isEqualTo(1);
        assertThat(rallyCryRepository.findById(rc2.getId()).orElseThrow().getSortOrder()).isEqualTo(2);
        assertThat(rallyCryRepository.findById(rc1.getId()).orElseThrow().getSortOrder()).isEqualTo(3);
    }

    @Test
    void createDefiningObjective_linksToRallyCry() {
        RallyCry rc = adminService.createRallyCry(new CreateRallyCryRequest("RC", null));

        DefiningObjective dobj = adminService.createDefiningObjective(
                new CreateDefiningObjectiveRequest(rc.getId(), "New DO", "desc"));

        assertThat(dobj.getRallyCryId()).isEqualTo(rc.getId());
        assertThat(dobj.getName()).isEqualTo("New DO");
    }

    @Test
    void deleteDefiningObjective_cascadesToOutcomes() {
        RallyCry rc = adminService.createRallyCry(new CreateRallyCryRequest("RC", null));

        DefiningObjective dobj = adminService.createDefiningObjective(
                new CreateDefiningObjectiveRequest(rc.getId(), "DO", null));

        Outcome outcome = adminService.createOutcome(
                new CreateOutcomeRequest(dobj.getId(), "Outcome", null));

        em.flush();
        em.clear();

        adminService.deleteDefiningObjective(dobj.getId());
        em.flush();
        em.clear();

        assertThat(definingObjectiveRepository.findById(dobj.getId())).isEmpty();
        assertThat(outcomeRepository.findById(outcome.getId())).isEmpty();
    }

    @Test
    void createOutcome_linksToDefiningObjective() {
        RallyCry rc = adminService.createRallyCry(new CreateRallyCryRequest("RC", null));
        DefiningObjective dobj = adminService.createDefiningObjective(
                new CreateDefiningObjectiveRequest(rc.getId(), "DO", null));

        Outcome outcome = adminService.createOutcome(
                new CreateOutcomeRequest(dobj.getId(), "New Outcome", "desc"));

        assertThat(outcome.getDefiningObjectiveId()).isEqualTo(dobj.getId());
        assertThat(outcome.getName()).isEqualTo("New Outcome");
    }

    @Test
    void getRallyCryImpact_countsLinkedCommits() {
        RallyCry rc = adminService.createRallyCry(new CreateRallyCryRequest("RC", null));
        DefiningObjective dobj = adminService.createDefiningObjective(
                new CreateDefiningObjectiveRequest(rc.getId(), "DO", null));
        Outcome outcome = adminService.createOutcome(
                new CreateOutcomeRequest(dobj.getId(), "Outcome", null));

        User user = TestDataFactory.createMember();
        user = userRepository.save(user);

        WeeklyPlan plan = TestDataFactory.createDraftPlan(user.getId());
        plan = weeklyPlanRepository.save(plan);

        weeklyCommitRepository.save(TestDataFactory.createCommit(plan.getId(), "Task 1", 1, outcome.getId()));
        weeklyCommitRepository.save(TestDataFactory.createCommit(plan.getId(), "Task 2", 2, outcome.getId()));
        em.flush();
        em.clear();

        Map<String, Long> impact = adminService.getRallyCryImpact(rc.getId());

        assertThat(impact.get("commitCount")).isEqualTo(2L);
    }

    @Test
    void updateDefiningObjective_updatesOnlyProvidedFields() {
        RallyCry rc = adminService.createRallyCry(new CreateRallyCryRequest("RC", null));
        DefiningObjective dobj = adminService.createDefiningObjective(
                new CreateDefiningObjectiveRequest(rc.getId(), "Original DO", "Original desc"));

        adminService.updateDefiningObjective(dobj.getId(), new UpdateDefiningObjectiveRequest("Updated DO", null, null));
        em.flush();
        em.clear();

        DefiningObjective updated = definingObjectiveRepository.findById(dobj.getId()).orElseThrow();
        assertThat(updated.getName()).isEqualTo("Updated DO");
        assertThat(updated.getDescription()).isEqualTo("Original desc");
    }

    @Test
    void updateOutcome_updatesOnlyProvidedFields() {
        RallyCry rc = adminService.createRallyCry(new CreateRallyCryRequest("RC", null));
        DefiningObjective dobj = adminService.createDefiningObjective(
                new CreateDefiningObjectiveRequest(rc.getId(), "DO", null));
        Outcome outcome = adminService.createOutcome(
                new CreateOutcomeRequest(dobj.getId(), "Original", "Original desc"));

        adminService.updateOutcome(outcome.getId(), new UpdateOutcomeRequest("Updated", null, null));
        em.flush();
        em.clear();

        Outcome updated = outcomeRepository.findById(outcome.getId()).orElseThrow();
        assertThat(updated.getName()).isEqualTo("Updated");
        assertThat(updated.getDescription()).isEqualTo("Original desc");
    }

    @Test
    void deleteRallyCry_throwsForNonexistent() {
        UUID randomId = UUID.randomUUID();

        assertThatThrownBy(() -> adminService.deleteRallyCry(randomId))
                .isInstanceOf(ResourceNotFoundException.class);
    }

    @Test
    void createDefiningObjective_assignsAutoIncrementedSortOrder() {
        RallyCry rc = adminService.createRallyCry(new CreateRallyCryRequest("RC", null));

        DefiningObjective do1 = adminService.createDefiningObjective(
                new CreateDefiningObjectiveRequest(rc.getId(), "DO 1", null));
        DefiningObjective do2 = adminService.createDefiningObjective(
                new CreateDefiningObjectiveRequest(rc.getId(), "DO 2", null));

        assertThat(do1.getSortOrder()).isEqualTo(1);
        assertThat(do2.getSortOrder()).isEqualTo(2);
    }
}
