package com.weeklycommit.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.weeklycommit.config.AiConfig;
import com.weeklycommit.dto.response.PlanHealthScoreResponse;
import com.weeklycommit.entity.WeeklyCommit;
import com.weeklycommit.entity.WeeklyPlan;
import com.weeklycommit.exception.ForbiddenException;
import com.weeklycommit.exception.ResourceNotFoundException;
import com.weeklycommit.repository.WeeklyCommitRepository;
import com.weeklycommit.repository.WeeklyPlanRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collections;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class AiHealthScoreService {

    private final OpenRouterService openRouterService;
    private final WeeklyPlanRepository weeklyPlanRepository;
    private final WeeklyCommitRepository weeklyCommitRepository;
    private final AiConfig aiConfig;
    private final ObjectMapper objectMapper;

    private static final PlanHealthScoreResponse EMPTY_RESPONSE =
            new PlanHealthScoreResponse(0, "N/A", Collections.emptyList(), "AI health scoring not configured");

    private static final PlanHealthScoreResponse FALLBACK_RESPONSE =
            new PlanHealthScoreResponse(0, "N/A", Collections.emptyList(), "Unable to generate health score — try again later");

    private static final String SYSTEM_PROMPT = """
            You are a plan health scoring assistant for a weekly planning tool. \
            You evaluate the quality and balance of a weekly plan based on: \
            chess category balance (strategic/operational/development), \
            RCDO coverage (how many commits are linked to outcomes), \
            effort distribution (S/M/L sizing), carry-forward load, and commit count.

            Score the plan from 0-100 and assign a letter grade (A, A-, B+, B, B-, C+, C, D, F). \
            Provide 2-5 specific insights about the plan's strengths and weaknesses.

            Return ONLY valid JSON, no markdown. Format:
            {
              "score": 78,
              "grade": "B+",
              "insights": [
                {"category": "balance", "message": "...", "impact": "positive|neutral|negative"}
              ],
              "summary": "One sentence overall assessment"
            }
            """;

    @Transactional(readOnly = true)
    public PlanHealthScoreResponse scorePlan(UUID planId, UUID userId) {
        if (!aiConfig.isEnabled()) {
            return EMPTY_RESPONSE;
        }

        WeeklyPlan plan = weeklyPlanRepository.findById(planId)
                .orElseThrow(() -> new ResourceNotFoundException("Plan not found"));

        if (!plan.getUserId().equals(userId)) {
            throw new ForbiddenException();
        }

        List<WeeklyCommit> commits = weeklyCommitRepository.findByWeeklyPlanId(planId);
        String userPrompt = buildPrompt(plan, commits);
        String aiResponse = openRouterService.chatCompletion(SYSTEM_PROMPT, userPrompt, 512);

        return parseResponse(aiResponse);
    }

    private String buildPrompt(WeeklyPlan plan, List<WeeklyCommit> commits) {
        StringBuilder sb = new StringBuilder();
        sb.append("## Plan for week of ").append(plan.getWeekStartDate()).append("\n");
        sb.append("Status: ").append(plan.getStatus()).append("\n");
        sb.append("Total commits: ").append(commits.size()).append("\n\n");

        int strategic = 0, operational = 0, development = 0;
        int small = 0, medium = 0, large = 0;
        int withOutcome = 0;
        int carryForward = 0;

        sb.append("## Commits\n");
        for (WeeklyCommit c : commits) {
            sb.append("- P").append(c.getPriority()).append(": ").append(c.getTitle());
            sb.append(" [").append(c.getChessCategory()).append(", ").append(c.getEffortSize()).append("]");
            if (c.getOutcomeId() != null) {
                sb.append(" (RCDO-linked)");
                withOutcome++;
            } else {
                sb.append(" (no RCDO link)");
            }
            if (c.getCarriedForwardFromId() != null) {
                sb.append(" [CARRIED FORWARD]");
                carryForward++;
            }
            sb.append("\n");

            if (c.getChessCategory() != null) {
                switch (c.getChessCategory()) {
                    case strategic -> strategic++;
                    case operational -> operational++;
                    case development -> development++;
                }
            }
            if (c.getEffortSize() != null) {
                switch (c.getEffortSize()) {
                    case S -> small++;
                    case M -> medium++;
                    case L -> large++;
                }
            }
        }

        sb.append("\n## Summary Statistics\n");
        sb.append("Chess category distribution: strategic=").append(strategic);
        sb.append(", operational=").append(operational);
        sb.append(", development=").append(development).append("\n");
        sb.append("Effort distribution: S=").append(small);
        sb.append(", M=").append(medium);
        sb.append(", L=").append(large).append("\n");
        sb.append("RCDO coverage: ").append(withOutcome).append("/").append(commits.size()).append("\n");
        sb.append("Carry-forward load: ").append(carryForward).append("\n");

        return sb.toString();
    }

    private PlanHealthScoreResponse parseResponse(String aiResponse) {
        if (aiResponse == null || aiResponse.isBlank()) {
            return FALLBACK_RESPONSE;
        }

        try {
            String json = aiResponse.strip();
            if (json.startsWith("```")) {
                json = json.replaceFirst("```(?:json)?\\s*", "").replaceFirst("\\s*```$", "");
            }
            return objectMapper.readValue(json, PlanHealthScoreResponse.class);
        } catch (Exception e) {
            log.error("Failed to parse AI health score response: {}", e.getMessage());
            return FALLBACK_RESPONSE;
        }
    }
}
