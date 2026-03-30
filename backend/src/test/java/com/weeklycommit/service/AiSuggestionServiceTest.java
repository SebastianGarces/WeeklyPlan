package com.weeklycommit.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.weeklycommit.config.AiConfig;
import com.weeklycommit.dto.request.SuggestCommitsRequest;
import com.weeklycommit.dto.response.SuggestCommitsResponse;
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

import java.time.LocalDate;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.when;

@SpringBootTest
@ActiveProfiles("test")
@Transactional
class AiSuggestionServiceTest {

    @Autowired private AiSuggestionService aiSuggestionService;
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
    private final LocalDate weekStart = LocalDate.of(2026, 3, 16);

    @BeforeEach
    void setUp() {
        // Enable AI for tests (overriding application-test.yml)
        aiConfig.setEnabled(true);

        testUser = new User();
        testUser.setEmail("ai-test-" + UUID.randomUUID() + "@example.com");
        testUser.setName("AI Test User");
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
        testPlan.setWeekStartDate(weekStart);
        testPlan.setStatus(WeekStatus.draft);
        testPlan = weeklyPlanRepository.save(testPlan);
    }

    @Test
    void suggestCommits_parsesValidAiResponse() {
        String aiJson = """
                {
                  "suggestions": [
                    {
                      "title": "Implement OAuth2 callback handler",
                      "description": "Build the callback endpoint for SSO flow",
                      "outcomeId": "%s",
                      "outcomeName": "Launch SSO by Q2",
                      "chessCategory": "strategic",
                      "effortSize": "M",
                      "rationale": "Critical path item for SSO delivery"
                    },
                    {
                      "title": "Write SSO integration tests",
                      "description": "Cover happy path and error cases",
                      "outcomeId": "%s",
                      "outcomeName": "Launch SSO by Q2",
                      "chessCategory": "development",
                      "effortSize": "S",
                      "rationale": "Ensures quality of SSO implementation"
                    }
                  ],
                  "summary": "Focus on SSO implementation this week"
                }
                """.formatted(testOutcome.getId(), testOutcome.getId());

        when(openRouterService.chatCompletion(anyString(), anyString())).thenReturn(aiJson);

        var request = new SuggestCommitsRequest(testPlan.getId(), null);
        SuggestCommitsResponse response = aiSuggestionService.suggestCommits(request, testUser.getId());

        assertThat(response).isNotNull();
        assertThat(response.suggestions()).hasSize(2);
        assertThat(response.suggestions().get(0).title()).isEqualTo("Implement OAuth2 callback handler");
        assertThat(response.suggestions().get(0).chessCategory()).isEqualTo("strategic");
        assertThat(response.suggestions().get(0).effortSize()).isEqualTo("M");
        assertThat(response.summary()).isEqualTo("Focus on SSO implementation this week");
    }

    @Test
    void suggestCommits_returnsEmptyWhenAiDisabled() {
        aiConfig.setEnabled(false);

        var request = new SuggestCommitsRequest(testPlan.getId(), null);
        SuggestCommitsResponse response = aiSuggestionService.suggestCommits(request, testUser.getId());

        assertThat(response).isNotNull();
        assertThat(response.suggestions()).isEmpty();
        assertThat(response.summary()).isEqualTo("AI suggestions not configured");
    }

    @Test
    void suggestCommits_handlesEmptyAiResponse() {
        when(openRouterService.chatCompletion(anyString(), anyString())).thenReturn("");

        var request = new SuggestCommitsRequest(testPlan.getId(), null);
        SuggestCommitsResponse response = aiSuggestionService.suggestCommits(request, testUser.getId());

        assertThat(response).isNotNull();
        assertThat(response.suggestions()).isEmpty();
        assertThat(response.summary()).contains("Unable to generate suggestions");
    }

    @Test
    void suggestCommits_handlesInvalidJsonResponse() {
        when(openRouterService.chatCompletion(anyString(), anyString())).thenReturn("not valid json at all");

        var request = new SuggestCommitsRequest(testPlan.getId(), null);
        SuggestCommitsResponse response = aiSuggestionService.suggestCommits(request, testUser.getId());

        assertThat(response).isNotNull();
        assertThat(response.suggestions()).isEmpty();
        assertThat(response.summary()).contains("Unable to generate suggestions");
    }

    @Test
    void suggestCommits_includesExistingCommitsInContext() {
        WeeklyCommit existing = new WeeklyCommit();
        existing.setWeeklyPlanId(testPlan.getId());
        existing.setTitle("Existing commit");
        existing.setPriority(1);
        existing.setOutcomeId(testOutcome.getId());
        weeklyCommitRepository.save(existing);

        String aiJson = """
                {
                  "suggestions": [
                    {
                      "title": "Follow-up task",
                      "description": "Continue from existing commit",
                      "outcomeId": "%s",
                      "outcomeName": "Launch SSO by Q2",
                      "chessCategory": "operational",
                      "effortSize": "S",
                      "rationale": "Natural continuation"
                    }
                  ],
                  "summary": "Build on existing work"
                }
                """.formatted(testOutcome.getId());

        when(openRouterService.chatCompletion(anyString(), anyString())).thenReturn(aiJson);

        var request = new SuggestCommitsRequest(testPlan.getId(), null);
        SuggestCommitsResponse response = aiSuggestionService.suggestCommits(request, testUser.getId());

        assertThat(response.suggestions()).hasSize(1);
        assertThat(response.suggestions().get(0).title()).isEqualTo("Follow-up task");
    }
}
