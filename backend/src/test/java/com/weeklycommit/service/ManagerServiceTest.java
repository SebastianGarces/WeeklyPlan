package com.weeklycommit.service;

import com.weeklycommit.entity.*;
import com.weeklycommit.entity.enums.*;
import com.weeklycommit.exception.ForbiddenException;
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
class ManagerServiceTest {

    @Autowired private ManagerService managerService;
    @Autowired private UserRepository userRepository;
    @Autowired private WeeklyPlanRepository weeklyPlanRepository;
    @Autowired private WeeklyCommitRepository weeklyCommitRepository;
    @Autowired private RallyCryRepository rallyCryRepository;
    @Autowired private DefiningObjectiveRepository definingObjectiveRepository;
    @Autowired private OutcomeRepository outcomeRepository;
    @Autowired private EntityManager em;

    private User manager;
    private User member;
    private Outcome testOutcome;
    private RallyCry testRallyCry;
    private final LocalDate weekStart = LocalDate.of(2026, 3, 16);

    @BeforeEach
    void setUp() {
        manager = TestDataFactory.createManager();
        manager = userRepository.save(manager);

        member = TestDataFactory.createMember();
        member.setManagerId(manager.getId());
        member = userRepository.save(member);

        testRallyCry = TestDataFactory.createActiveRallyCry("Test RC");
        testRallyCry = rallyCryRepository.save(testRallyCry);

        DefiningObjective dobj = TestDataFactory.createDefiningObjective(testRallyCry.getId(), "Test DO", 1);
        dobj = definingObjectiveRepository.save(dobj);

        testOutcome = TestDataFactory.createOutcome(dobj.getId(), "Test Outcome", 1);
        testOutcome = outcomeRepository.save(testOutcome);
    }

    @Test
    void getTeamDashboard_returnsEmptyForNoReports() {
        User loneManager = TestDataFactory.createManager();
        loneManager = userRepository.save(loneManager);

        Map<String, Object> dashboard = managerService.getTeamDashboard(loneManager.getId(), weekStart);

        assertThat(dashboard.get("totalCommits")).isEqualTo(0);
        assertThat((List<?>) dashboard.get("members")).isEmpty();
    }

    @Test
    void getTeamDashboard_aggregatesCommitCounts() {
        WeeklyPlan plan = TestDataFactory.createDraftPlan(member.getId(), weekStart);
        plan = weeklyPlanRepository.save(plan);

        weeklyCommitRepository.save(TestDataFactory.createCommit(plan.getId(), "Task 1", 1, testOutcome.getId()));
        weeklyCommitRepository.save(TestDataFactory.createCommit(plan.getId(), "Task 2", 2, testOutcome.getId()));
        em.flush();
        em.clear();

        Map<String, Object> dashboard = managerService.getTeamDashboard(manager.getId(), weekStart);

        assertThat(dashboard.get("totalCommits")).isEqualTo(2);
    }

    @Test
    void getTeamDashboard_calculatesAlignmentPercentage() {
        WeeklyPlan plan = TestDataFactory.createDraftPlan(member.getId(), weekStart);
        plan = weeklyPlanRepository.save(plan);

        weeklyCommitRepository.save(TestDataFactory.createCommit(plan.getId(), "Aligned", 1, testOutcome.getId()));
        WeeklyCommit unaligned = TestDataFactory.createCommit(plan.getId(), "Unaligned", 2);
        unaligned.setOutcomeId(null);
        weeklyCommitRepository.save(unaligned);
        em.flush();
        em.clear();

        Map<String, Object> dashboard = managerService.getTeamDashboard(manager.getId(), weekStart);

        assertThat(dashboard.get("rcdoAlignedPercentage")).isEqualTo(50);
    }

    @Test
    void getTeamDashboard_calculatesCompletionPercentage() {
        WeeklyPlan plan = TestDataFactory.createDraftPlan(member.getId(), weekStart);
        plan = weeklyPlanRepository.save(plan);

        WeeklyCommit done = TestDataFactory.createCommit(plan.getId(), "Done", 1, testOutcome.getId());
        done.setReconciliationStatus(ReconciliationStatus.done);
        weeklyCommitRepository.save(done);

        weeklyCommitRepository.save(TestDataFactory.createCommit(plan.getId(), "Pending", 2, testOutcome.getId()));
        em.flush();
        em.clear();

        Map<String, Object> dashboard = managerService.getTeamDashboard(manager.getId(), weekStart);

        assertThat(dashboard.get("completedPercentage")).isEqualTo(50);
    }

    @Test
    void getTeamDashboard_countsCarryForwards() {
        WeeklyPlan plan = TestDataFactory.createDraftPlan(member.getId(), weekStart);
        plan = weeklyPlanRepository.save(plan);

        WeeklyCommit carry = TestDataFactory.createCommit(plan.getId(), "Carry", 1, testOutcome.getId());
        carry.setCarryForward(true);
        carry.setReconciliationStatus(ReconciliationStatus.not_done);
        weeklyCommitRepository.save(carry);

        weeklyCommitRepository.save(TestDataFactory.createCommit(plan.getId(), "Normal", 2, testOutcome.getId()));
        em.flush();
        em.clear();

        Map<String, Object> dashboard = managerService.getTeamDashboard(manager.getId(), weekStart);

        assertThat(dashboard.get("carryForwardCount")).isEqualTo(1);
    }

    @Test
    @SuppressWarnings("unchecked")
    void getTeamDashboard_computesRcdoDistribution() {
        WeeklyPlan plan = TestDataFactory.createDraftPlan(member.getId(), weekStart);
        plan = weeklyPlanRepository.save(plan);

        weeklyCommitRepository.save(TestDataFactory.createCommit(plan.getId(), "Task 1", 1, testOutcome.getId()));
        weeklyCommitRepository.save(TestDataFactory.createCommit(plan.getId(), "Task 2", 2, testOutcome.getId()));
        em.flush();
        em.clear();

        Map<String, Object> dashboard = managerService.getTeamDashboard(manager.getId(), weekStart);

        Map<String, Object> rcdoDist = (Map<String, Object>) dashboard.get("rcdoDistribution");
        assertThat(rcdoDist).isNotNull();
        List<Map<String, Object>> rallyCries = (List<Map<String, Object>>) rcdoDist.get("rallyCries");
        assertThat(rallyCries).isNotEmpty();
    }

    @Test
    @SuppressWarnings("unchecked")
    void getTeamDashboard_computesTrendsVsPreviousWeek() {
        // Previous week
        LocalDate prevWeek = weekStart.minusDays(7);
        WeeklyPlan prevPlan = TestDataFactory.createDraftPlan(member.getId(), prevWeek);
        prevPlan = weeklyPlanRepository.save(prevPlan);
        weeklyCommitRepository.save(TestDataFactory.createCommit(prevPlan.getId(), "Prev task", 1, testOutcome.getId()));

        // Current week
        WeeklyPlan currPlan = TestDataFactory.createDraftPlan(member.getId(), weekStart);
        currPlan = weeklyPlanRepository.save(currPlan);
        weeklyCommitRepository.save(TestDataFactory.createCommit(currPlan.getId(), "Curr 1", 1, testOutcome.getId()));
        weeklyCommitRepository.save(TestDataFactory.createCommit(currPlan.getId(), "Curr 2", 2, testOutcome.getId()));
        em.flush();
        em.clear();

        Map<String, Object> dashboard = managerService.getTeamDashboard(manager.getId(), weekStart);

        Map<String, Object> trends = (Map<String, Object>) dashboard.get("trends");
        assertThat(trends).isNotNull();
        assertThat((int) trends.get("totalCommits")).isEqualTo(1); // 2 - 1 = 1
    }

    @Test
    void getTeamDashboard_calculatesCapacityPoints() {
        WeeklyPlan plan = TestDataFactory.createDraftPlan(member.getId(), weekStart);
        plan = weeklyPlanRepository.save(plan);

        WeeklyCommit small = TestDataFactory.createCommit(plan.getId(), "Small", 1, testOutcome.getId());
        small.setEffortSize(EffortSize.S);
        weeklyCommitRepository.save(small);

        WeeklyCommit medium = TestDataFactory.createCommit(plan.getId(), "Medium", 2, testOutcome.getId());
        medium.setEffortSize(EffortSize.M);
        weeklyCommitRepository.save(medium);

        WeeklyCommit large = TestDataFactory.createCommit(plan.getId(), "Large", 3, testOutcome.getId());
        large.setEffortSize(EffortSize.L);
        weeklyCommitRepository.save(large);

        em.flush();
        em.clear();

        Map<String, Object> dashboard = managerService.getTeamDashboard(manager.getId(), weekStart);

        // S=1, M=2, L=4 => 1 + 2 + 4 = 7
        assertThat(dashboard.get("capacityPoints")).isEqualTo(7);
    }

    @Test
    void getTeamMemberDetail_returnsMemberInfo() {
        Map<String, Object> detail = managerService.getTeamMemberDetail(manager.getId(), member.getId());

        @SuppressWarnings("unchecked")
        Map<String, Object> userInfo = (Map<String, Object>) detail.get("user");
        assertThat(userInfo.get("id")).isEqualTo(member.getId().toString());
        assertThat(userInfo.get("name")).isEqualTo(member.getName());
    }

    @Test
    void getTeamMemberDetail_rejectsNonDirectReport() {
        User otherMember = TestDataFactory.createMember();
        otherMember = userRepository.save(otherMember);

        UUID managerId = manager.getId();
        UUID otherMemberId = otherMember.getId();

        assertThatThrownBy(() -> managerService.getTeamMemberDetail(managerId, otherMemberId))
                .isInstanceOf(ForbiddenException.class);
    }

    @Test
    @SuppressWarnings("unchecked")
    void getTeamMemberDetail_returnsFocusDistribution() {
        WeeklyPlan plan = TestDataFactory.createDraftPlan(member.getId(), weekStart);
        plan = weeklyPlanRepository.save(plan);

        WeeklyCommit strategic = TestDataFactory.createCommit(plan.getId(), "Strategic", 1, testOutcome.getId());
        strategic.setChessCategory(ChessCategory.strategic);
        weeklyCommitRepository.save(strategic);

        WeeklyCommit operational = TestDataFactory.createCommit(plan.getId(), "Operational", 2, testOutcome.getId());
        operational.setChessCategory(ChessCategory.operational);
        weeklyCommitRepository.save(operational);

        em.flush();
        em.clear();

        Map<String, Object> detail = managerService.getTeamMemberDetail(manager.getId(), member.getId());

        Map<String, Object> focusDist = (Map<String, Object>) detail.get("focusDistribution");
        assertThat(focusDist).isNotNull();

        Map<String, Object> strategicDist = (Map<String, Object>) focusDist.get("strategic");
        assertThat((int) strategicDist.get("count")).isEqualTo(1);

        Map<String, Object> operationalDist = (Map<String, Object>) focusDist.get("operational");
        assertThat((int) operationalDist.get("count")).isEqualTo(1);
    }

    @Test
    void getTeamMemberDetail_throwsForNonexistentMember() {
        UUID managerId = manager.getId();
        UUID randomId = UUID.randomUUID();

        assertThatThrownBy(() -> managerService.getTeamMemberDetail(managerId, randomId))
                .isInstanceOf(ResourceNotFoundException.class);
    }
}
