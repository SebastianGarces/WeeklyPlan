package com.weeklycommit.controller;

import com.weeklycommit.dto.request.PlanHealthScoreRequest;
import com.weeklycommit.dto.request.SuggestCommitsRequest;
import com.weeklycommit.dto.response.ManagerInsightsResponse;
import com.weeklycommit.dto.response.PlanHealthScoreResponse;
import com.weeklycommit.dto.response.SuggestCommitsResponse;
import com.weeklycommit.security.UserPrincipal;
import com.weeklycommit.service.AiHealthScoreService;
import com.weeklycommit.service.AiInsightsService;
import com.weeklycommit.service.AiSuggestionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/ai")
@RequiredArgsConstructor
public class AiController {

    private final AiSuggestionService aiSuggestionService;
    private final AiInsightsService aiInsightsService;
    private final AiHealthScoreService aiHealthScoreService;

    @PostMapping("/suggest-commits")
    public SuggestCommitsResponse suggestCommits(
            @Valid @RequestBody SuggestCommitsRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {
        return aiSuggestionService.suggestCommits(request, principal.id());
    }

    @GetMapping("/manager-insights")
    public ManagerInsightsResponse getManagerInsights(
            @RequestParam("weekStart") String weekStart,
            @AuthenticationPrincipal UserPrincipal principal) {
        return aiInsightsService.getManagerInsights(principal.id(), LocalDate.parse(weekStart));
    }

    @GetMapping("/member-insights")
    public ManagerInsightsResponse getMemberInsights(
            @RequestParam("userId") UUID userId,
            @RequestParam("weekStart") String weekStart,
            @AuthenticationPrincipal UserPrincipal principal) {
        return aiInsightsService.getMemberInsights(principal.id(), userId, LocalDate.parse(weekStart));
    }

    @PostMapping("/plan-health-score")
    public PlanHealthScoreResponse getPlanHealthScore(
            @Valid @RequestBody PlanHealthScoreRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {
        return aiHealthScoreService.scorePlan(request.planId(), principal.id());
    }

    @GetMapping("/report-summary")
    public Map<String, Object> getReportSummary(
            @RequestParam("weekStart") String weekStart,
            @AuthenticationPrincipal UserPrincipal principal) {
        return aiInsightsService.getReportSummary(principal.id(), LocalDate.parse(weekStart));
    }
}
