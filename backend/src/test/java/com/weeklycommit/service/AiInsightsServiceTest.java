package com.weeklycommit.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.weeklycommit.config.AiConfig;
import com.weeklycommit.dto.response.ManagerInsightsResponse;
import com.weeklycommit.entity.*;
import com.weeklycommit.entity.enums.*;
import com.weeklycommit.repository.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.transaction.annotation.Transactional;

import jakarta.persistence.EntityManager;

import java.time.LocalDate;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

@SpringBootTest
@ActiveProfiles("test")
@Transactional
class AiInsightsServiceTest {

    @Autowired private AiInsightsService aiInsightsService;
    @Autowired private AiConfig aiConfig;
    @Autowired private UserRepository userRepository;
    @Autowired private WeeklyPlanRepository weeklyPlanRepository;
    @Autowired private WeeklyCommitRepository weeklyCommitRepository;
    @Autowired private RallyCryRepository rallyCryRepository;
    @Autowired private DefiningObjectiveRepository definingObjectiveRepository;
    @Autowired private OutcomeRepository outcomeRepository;
    @Autowired private AiInsightsCacheRepository aiInsightsCacheRepository;
    @Autowired private EntityManager entityManager;

    @MockitoBean private OpenRouterService openRouterService;

    private User manager;
    private User member;
    private WeeklyPlan memberPlan;
    private Outcome testOutcome;
    private final LocalDate weekStart = LocalDate.of(2026, 3, 16);

    @BeforeEach
    void setUp() {
        aiConfig.setEnabled(true);

        manager = new User();
        manager.setEmail("mgr-insights-" + UUID.randomUUID() + "@example.com");
        manager.setName("Test Manager");
        manager.setPasswordHash("hash");
        manager.setRole(UserRole.manager);
        manager = userRepository.save(manager);

        member = new User();
        member.setEmail("mbr-insights-" + UUID.randomUUID() + "@example.com");
        member.setName("Test Member");
        member.setPasswordHash("hash");
        member.setRole(UserRole.member);
        member.setManagerId(manager.getId());
        member = userRepository.save(member);

        RallyCry rc = new RallyCry();
        rc.setName("Revenue Growth");
        rc.setActive(true);
        rc.setSortOrder(1);
        rc = rallyCryRepository.save(rc);

        DefiningObjective dobj = new DefiningObjective();
        dobj.setRallyCryId(rc.getId());
        dobj.setName("Platform Expansion");
        dobj.setSortOrder(1);
        dobj = definingObjectiveRepository.save(dobj);

        testOutcome = new Outcome();
        testOutcome.setDefiningObjectiveId(dobj.getId());
        testOutcome.setName("Launch SSO by Q2");
        testOutcome.setSortOrder(1);
        testOutcome = outcomeRepository.save(testOutcome);

        memberPlan = new WeeklyPlan();
        memberPlan.setUserId(member.getId());
        memberPlan.setWeekStartDate(weekStart);
        memberPlan.setStatus(WeekStatus.draft);
        memberPlan = weeklyPlanRepository.save(memberPlan);

        WeeklyCommit commit = new WeeklyCommit();
        commit.setWeeklyPlanId(memberPlan.getId());
        commit.setTitle("Implement SSO");
        commit.setPriority(1);
        commit.setOutcomeId(testOutcome.getId());
        commit.setChessCategory(ChessCategory.strategic);
        commit.setEffortSize(EffortSize.M);
        weeklyCommitRepository.save(commit);
    }

    @Test
    void getManagerInsights_returnsInsightsWhenAiRespondsWithValidJson() {
        String aiJson = """
                {
                  "insights": [
                    {
                      "category": "team_trend",
                      "severity": "info",
                      "message": "Team is focused on SSO delivery",
                      "detail": "1 out of 1 members working on SSO-related commits"
                    },
                    {
                      "category": "positive",
                      "severity": "info",
                      "message": "100%% RCDO alignment",
                      "detail": "All commits are linked to strategic outcomes"
                    }
                  ],
                  "generatedAt": "2026-03-16T10:00:00Z"
                }
                """;

        when(openRouterService.chatCompletion(anyString(), anyString())).thenReturn(aiJson);

        ManagerInsightsResponse response = aiInsightsService.getManagerInsights(manager.getId(), weekStart);

        assertThat(response).isNotNull();
        assertThat(response.insights()).hasSize(2);
        assertThat(response.insights().get(0).category()).isEqualTo("team_trend");
        assertThat(response.insights().get(0).severity()).isEqualTo("info");
        assertThat(response.insights().get(0).message()).isEqualTo("Team is focused on SSO delivery");
        assertThat(response.insights().get(1).category()).isEqualTo("positive");
    }

    @Test
    void getManagerInsights_returnsEmptyWhenAiDisabled() {
        aiConfig.setEnabled(false);

        ManagerInsightsResponse response = aiInsightsService.getManagerInsights(manager.getId(), weekStart);

        assertThat(response).isNotNull();
        assertThat(response.insights()).isEmpty();
        verify(openRouterService, never()).chatCompletion(anyString(), anyString());
    }

    @Test
    void getManagerInsights_returnsCachedInsightsWhenCacheIsValid() {
        String aiJson = """
                {
                  "insights": [
                    {
                      "category": "recommendation",
                      "severity": "warning",
                      "message": "Consider balancing workload",
                      "detail": "Some members have no commits"
                    }
                  ],
                  "generatedAt": "2026-03-16T10:00:00Z"
                }
                """;

        when(openRouterService.chatCompletion(anyString(), anyString())).thenReturn(aiJson);

        // First call: should call AI
        ManagerInsightsResponse first = aiInsightsService.getManagerInsights(manager.getId(), weekStart);
        assertThat(first.insights()).hasSize(1);

        // Second call: should use cache (AI not called again)
        ManagerInsightsResponse second = aiInsightsService.getManagerInsights(manager.getId(), weekStart);
        assertThat(second.insights()).hasSize(1);
        assertThat(second.insights().get(0).message()).isEqualTo("Consider balancing workload");

        // OpenRouter should only have been called once
        verify(openRouterService, times(1)).chatCompletion(anyString(), anyString());
    }

    @Test
    void getManagerInsights_regeneratesWhenDataHashChanges() {
        String aiJson1 = """
                {
                  "insights": [
                    {
                      "category": "team_trend",
                      "severity": "info",
                      "message": "First generation",
                      "detail": "Details"
                    }
                  ],
                  "generatedAt": "2026-03-16T10:00:00Z"
                }
                """;
        String aiJson2 = """
                {
                  "insights": [
                    {
                      "category": "team_trend",
                      "severity": "info",
                      "message": "Second generation",
                      "detail": "Updated details"
                    }
                  ],
                  "generatedAt": "2026-03-16T11:00:00Z"
                }
                """;

        when(openRouterService.chatCompletion(anyString(), anyString()))
                .thenReturn(aiJson1)
                .thenReturn(aiJson2);

        // First call
        ManagerInsightsResponse first = aiInsightsService.getManagerInsights(manager.getId(), weekStart);
        assertThat(first.insights().get(0).message()).isEqualTo("First generation");

        // Modify data to change the hash (add a new commit)
        WeeklyCommit newCommit = new WeeklyCommit();
        newCommit.setWeeklyPlanId(memberPlan.getId());
        newCommit.setTitle("New commit to change hash");
        newCommit.setPriority(2);
        newCommit.setChessCategory(ChessCategory.operational);
        newCommit.setEffortSize(EffortSize.S);
        weeklyCommitRepository.save(newCommit);

        // Flush and clear the JPA first-level cache so the dashboard query sees the new commit
        entityManager.flush();
        entityManager.clear();

        // Second call should regenerate because data changed
        ManagerInsightsResponse second = aiInsightsService.getManagerInsights(manager.getId(), weekStart);
        assertThat(second.insights().get(0).message()).isEqualTo("Second generation");

        verify(openRouterService, times(2)).chatCompletion(anyString(), anyString());
    }

    @Test
    void getManagerInsights_handlesAiFailureGracefully() {
        when(openRouterService.chatCompletion(anyString(), anyString())).thenReturn("");

        ManagerInsightsResponse response = aiInsightsService.getManagerInsights(manager.getId(), weekStart);

        assertThat(response).isNotNull();
        assertThat(response.insights()).isEmpty();
    }

    @Test
    void getManagerInsights_handlesInvalidJsonGracefully() {
        when(openRouterService.chatCompletion(anyString(), anyString())).thenReturn("not valid json");

        ManagerInsightsResponse response = aiInsightsService.getManagerInsights(manager.getId(), weekStart);

        assertThat(response).isNotNull();
        assertThat(response.insights()).isEmpty();
    }

    @Test
    void getMemberInsights_returnsInsightsForValidMember() {
        String aiJson = """
                {
                  "insights": [
                    {
                      "category": "member_alert",
                      "severity": "info",
                      "message": "Test Member is focused on strategic work",
                      "detail": "100%% of commits are strategic category"
                    }
                  ],
                  "generatedAt": "2026-03-16T10:00:00Z"
                }
                """;

        when(openRouterService.chatCompletion(anyString(), anyString())).thenReturn(aiJson);

        ManagerInsightsResponse response = aiInsightsService.getMemberInsights(
                manager.getId(), member.getId(), weekStart);

        assertThat(response).isNotNull();
        assertThat(response.insights()).hasSize(1);
        assertThat(response.insights().get(0).category()).isEqualTo("member_alert");
    }

    @Test
    void getMemberInsights_returnsEmptyWhenAiDisabled() {
        aiConfig.setEnabled(false);

        ManagerInsightsResponse response = aiInsightsService.getMemberInsights(
                manager.getId(), member.getId(), weekStart);

        assertThat(response).isNotNull();
        assertThat(response.insights()).isEmpty();
    }
}
