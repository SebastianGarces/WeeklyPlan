package com.weeklycommit.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.weeklycommit.config.AiConfig;
import com.weeklycommit.dto.request.SuggestCommitsRequest;
import com.weeklycommit.dto.response.RcdoHierarchyResponse;
import com.weeklycommit.dto.response.SuggestCommitsResponse;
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

import java.time.LocalDate;
import java.util.Collections;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class AiSuggestionService {

    private final OpenRouterService openRouterService;
    private final RcdoService rcdoService;
    private final WeeklyPlanRepository weeklyPlanRepository;
    private final WeeklyCommitRepository weeklyCommitRepository;
    private final WeeklyPlanService weeklyPlanService;
    private final AiConfig aiConfig;
    private final ObjectMapper objectMapper;

    private static final String SYSTEM_PROMPT = """
            You are a weekly planning assistant for a team using the RCDO framework \
            (Rally Cries > Defining Objectives > Outcomes). You help team members \
            plan their weekly commits -- specific, actionable items they will accomplish.

            Each commit has: title (concise action item), description (optional details), \
            chess category (strategic/operational/development), effort size (S/M/L), \
            and a link to an RCDO Outcome.

            Generate 3-5 commit suggestions. Return ONLY valid JSON, no markdown.

            Response format:
            {
              "suggestions": [
                {
                  "title": "...",
                  "description": "...",
                  "outcomeId": "...",
                  "outcomeName": "...",
                  "chessCategory": "strategic|operational|development",
                  "effortSize": "S|M|L",
                  "rationale": "..."
                }
              ],
              "summary": "Brief overview of the suggested focus"
            }
            """;

    @Transactional(readOnly = true)
    public SuggestCommitsResponse suggestCommits(SuggestCommitsRequest request, UUID userId) {
        if (!aiConfig.isEnabled()) {
            return new SuggestCommitsResponse(Collections.emptyList(), "AI suggestions not configured");
        }

        WeeklyPlan plan = weeklyPlanRepository.findById(request.weeklyPlanId())
                .orElseThrow(() -> new ResourceNotFoundException("Plan not found"));

        if (!plan.getUserId().equals(userId)) {
            throw new ForbiddenException();
        }

        String userPrompt = buildUserPrompt(plan, userId, request.context());
        String aiResponse = openRouterService.chatCompletion(SYSTEM_PROMPT, userPrompt);

        return parseResponse(aiResponse);
    }

    private String buildUserPrompt(WeeklyPlan plan, UUID userId, String additionalContext) {
        StringBuilder sb = new StringBuilder();

        // RCDO hierarchy
        List<RcdoHierarchyResponse> hierarchy = rcdoService.getActiveHierarchy();
        sb.append("=== Active RCDO Hierarchy ===\n");
        for (var rc : hierarchy) {
            sb.append("Rally Cry: ").append(rc.name()).append("\n");
            for (var dobj : rc.definingObjectives()) {
                sb.append("  Defining Objective: ").append(dobj.name()).append("\n");
                for (var outcome : dobj.outcomes()) {
                    sb.append("    Outcome [").append(outcome.id()).append("]: ").append(outcome.name()).append("\n");
                }
            }
        }

        // Current week's existing commits
        List<WeeklyCommit> currentCommits = weeklyCommitRepository.findByWeeklyPlanId(plan.getId());
        if (!currentCommits.isEmpty()) {
            sb.append("\n=== Current Week's Commits ===\n");
            for (var c : currentCommits) {
                sb.append("- ").append(c.getTitle());
                if (c.getChessCategory() != null) {
                    sb.append(" [").append(c.getChessCategory()).append("]");
                }
                if (c.getEffortSize() != null) {
                    sb.append(" (").append(c.getEffortSize()).append(")");
                }
                if (c.getCarriedForwardFromId() != null) {
                    sb.append(" [CARRIED FORWARD]");
                }
                sb.append("\n");
            }
        }

        // Past 4 weeks of plans
        sb.append("\n=== Recent History (last 4 weeks) ===\n");
        LocalDate weekStart = plan.getWeekStartDate();
        for (int i = 1; i <= 4; i++) {
            LocalDate pastWeek = weekStart.minusDays(7L * i);
            WeeklyPlan pastPlan = weeklyPlanService.getWeeklyPlan(userId, pastWeek);
            if (pastPlan != null) {
                List<WeeklyCommit> pastCommits = weeklyCommitRepository.findByWeeklyPlanId(pastPlan.getId());
                sb.append("Week of ").append(pastWeek).append(" (").append(pastPlan.getStatus()).append("):\n");
                for (var c : pastCommits) {
                    sb.append("  - ").append(c.getTitle());
                    if (c.getReconciliationStatus() != null) {
                        sb.append(" [").append(c.getReconciliationStatus()).append("]");
                    }
                    sb.append("\n");
                }
            }
        }

        if (additionalContext != null && !additionalContext.isBlank()) {
            sb.append("\n=== Additional Context ===\n").append(additionalContext).append("\n");
        }

        return sb.toString();
    }

    private SuggestCommitsResponse parseResponse(String aiResponse) {
        if (aiResponse == null || aiResponse.isBlank()) {
            return new SuggestCommitsResponse(Collections.emptyList(), "Unable to generate suggestions — try again later");
        }

        try {
            // Strip any markdown code fences if present
            String json = aiResponse.strip();
            if (json.startsWith("```")) {
                json = json.replaceFirst("```(?:json)?\\s*", "").replaceFirst("\\s*```$", "");
            }

            return objectMapper.readValue(json, SuggestCommitsResponse.class);
        } catch (Exception e) {
            log.error("Failed to parse AI response: {}", e.getMessage());
            return new SuggestCommitsResponse(Collections.emptyList(), "Unable to generate suggestions — try again later");
        }
    }
}
