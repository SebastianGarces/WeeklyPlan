package com.weeklycommit.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.weeklycommit.config.AiConfig;
import com.weeklycommit.dto.response.PlanHealthScoreResponse;
import com.weeklycommit.entity.*;
import com.weeklycommit.entity.enums.*;
import com.weeklycommit.exception.ForbiddenException;
import com.weeklycommit.exception.ResourceNotFoundException;
import com.weeklycommit.repository.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.when;

@SpringBootTest
@ActiveProfiles("test")
@Transactional
class AiHealthScoreServiceTest {

    @Autowired private AiHealthScoreService aiHealthScoreService;
    @Autowired private AiConfig aiConfig;
    @Autowired private UserRepository userRepository;
    @Autowired private WeeklyPlanRepository weeklyPlanRepository;
    @Autowired private WeeklyCommitRepository weeklyCommitRepository;
    @Autowired private RallyCryRepository rallyCryRepository;
    @Autowired private DefiningObjectiveRepository definingObjectiveRepository;
    @Autowired private OutcomeRepository outcomeRepository;

    @MockitoBean private OpenRouterService openRouterService;

    private User testUser;
    private WeeklyPlan testPlan;
    private Outcome testOutcome;

    @BeforeEach
    void setUp() {
        aiConfig.setEnabled(true);

        testUser = new User();
        testUser.setEmail("health-test-" + UUID.randomUUID() + "@example.com");
        testUser.setName("Health Test User");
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

        testOutcome = new Outcome();
        testOutcome.setDefiningObjectiveId(dobj.getId());
        testOutcome.setName("Launch SSO by Q2");
        testOutcome = outcomeRepository.save(testOutcome);

        testPlan = new WeeklyPlan();
        testPlan.setUserId(testUser.getId());
        testPlan.setWeekStartDate(LocalDate.of(2026, 3, 16));
        testPlan.setStatus(WeekStatus.draft);
        testPlan = weeklyPlanRepository.save(testPlan);

        // Add a commit to the plan
        WeeklyCommit commit = new WeeklyCommit();
        commit.setWeeklyPlanId(testPlan.getId());
        commit.setTitle("Implement OAuth2");
        commit.setChessCategory(ChessCategory.strategic);
        commit.setEffortSize(EffortSize.M);
        commit.setPriority(1);
        commit.setOutcomeId(testOutcome.getId());
        weeklyCommitRepository.save(commit);
    }

    @Test
    void scorePlan_parsesValidAiResponse() {
        String aiJson = """
                {
                  "score": 78,
                  "grade": "B+",
                  "insights": [
                    {
                      "category": "balance",
                      "message": "Good strategic focus",
                      "impact": "positive"
                    },
                    {
                      "category": "coverage",
                      "message": "All commits are RCDO-aligned",
                      "impact": "positive"
                    }
                  ],
                  "summary": "Well-structured plan with room for effort diversification"
                }
                """;

        when(openRouterService.chatCompletion(anyString(), anyString(), anyInt())).thenReturn(aiJson);

        PlanHealthScoreResponse response = aiHealthScoreService.scorePlan(testPlan.getId(), testUser.getId());

        assertThat(response).isNotNull();
        assertThat(response.score()).isEqualTo(78);
        assertThat(response.grade()).isEqualTo("B+");
        assertThat(response.insights()).hasSize(2);
        assertThat(response.insights().get(0).category()).isEqualTo("balance");
        assertThat(response.summary()).isEqualTo("Well-structured plan with room for effort diversification");
    }

    @Test
    void scorePlan_returnsEmptyWhenAiDisabled() {
        aiConfig.setEnabled(false);

        PlanHealthScoreResponse response = aiHealthScoreService.scorePlan(testPlan.getId(), testUser.getId());

        assertThat(response).isNotNull();
        assertThat(response.score()).isEqualTo(0);
        assertThat(response.insights()).isEmpty();
        assertThat(response.summary()).isEqualTo("AI health scoring not configured");
    }

    @Test
    void scorePlan_handlesEmptyAiResponse() {
        when(openRouterService.chatCompletion(anyString(), anyString(), anyInt())).thenReturn("");

        PlanHealthScoreResponse response = aiHealthScoreService.scorePlan(testPlan.getId(), testUser.getId());

        assertThat(response).isNotNull();
        assertThat(response.score()).isEqualTo(0);
        assertThat(response.insights()).isEmpty();
    }

    @Test
    void scorePlan_handlesInvalidJsonResponse() {
        when(openRouterService.chatCompletion(anyString(), anyString(), anyInt())).thenReturn("not valid json");

        PlanHealthScoreResponse response = aiHealthScoreService.scorePlan(testPlan.getId(), testUser.getId());

        assertThat(response).isNotNull();
        assertThat(response.score()).isEqualTo(0);
        assertThat(response.insights()).isEmpty();
    }

    @Test
    void scorePlan_throwsForbiddenForNonOwner() {
        User otherUser = new User();
        otherUser.setEmail("other-" + UUID.randomUUID() + "@example.com");
        otherUser.setName("Other User");
        otherUser.setPasswordHash("hash");
        otherUser.setRole(UserRole.member);
        otherUser = userRepository.save(otherUser);

        UUID otherUserId = otherUser.getId();
        UUID planId = testPlan.getId();
        assertThatThrownBy(() -> aiHealthScoreService.scorePlan(planId, otherUserId))
                .isInstanceOf(ForbiddenException.class);
    }

    @Test
    void scorePlan_throwsNotFoundForNonexistentPlan() {
        UUID randomId = UUID.randomUUID();
        UUID userId = testUser.getId();
        assertThatThrownBy(() -> aiHealthScoreService.scorePlan(randomId, userId))
                .isInstanceOf(ResourceNotFoundException.class);
    }
}
