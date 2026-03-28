package com.weeklycommit.controller;

import com.weeklycommit.dto.request.UpdateReflectionRequest;
import com.weeklycommit.dto.response.PersonalAnalyticsResponse;
import com.weeklycommit.dto.response.WeekDiffResponse;
import com.weeklycommit.entity.WeeklyPlan;
import com.weeklycommit.security.UserPrincipal;
import com.weeklycommit.service.PersonalAnalyticsService;
import com.weeklycommit.service.WeekDiffService;
import com.weeklycommit.service.WeeklyPlanService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/plans")
@RequiredArgsConstructor
public class WeeklyPlanController {

    private final WeeklyPlanService weeklyPlanService;
    private final PersonalAnalyticsService personalAnalyticsService;
    private final WeekDiffService weekDiffService;

    @PostMapping("/current")
    public WeeklyPlan getOrCreateWeeklyPlan(
            @RequestParam("weekStart") String weekStart,
            @AuthenticationPrincipal UserPrincipal principal) {
        return weeklyPlanService.getOrCreateWeeklyPlan(principal.id(), LocalDate.parse(weekStart));
    }

    @GetMapping
    public WeeklyPlan getWeeklyPlan(
            @RequestParam("weekStart") String weekStart,
            @AuthenticationPrincipal UserPrincipal principal) {
        return weeklyPlanService.getWeeklyPlan(principal.id(), LocalDate.parse(weekStart));
    }

    @PostMapping("/{planId}/lock")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void lockWeeklyPlan(
            @PathVariable UUID planId,
            @AuthenticationPrincipal UserPrincipal principal) {
        weeklyPlanService.lockWeeklyPlan(planId, principal.id());
    }

    @PostMapping("/{planId}/start-reconciliation")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void startReconciliation(
            @PathVariable UUID planId,
            @AuthenticationPrincipal UserPrincipal principal) {
        weeklyPlanService.startReconciliation(planId, principal.id());
    }

    @PostMapping("/{planId}/finalize")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void finalizeReconciliation(
            @PathVariable UUID planId,
            @AuthenticationPrincipal UserPrincipal principal) {
        weeklyPlanService.finalizeReconciliation(planId, principal.id());
    }

    @PatchMapping("/{planId}/reflection")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void updatePlanReflection(
            @PathVariable UUID planId,
            @Valid @RequestBody UpdateReflectionRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {
        weeklyPlanService.updatePlanReflection(planId, principal.id(), request.notes());
    }

    @GetMapping("/detail")
    public WeeklyPlan getWeeklyPlanDetail(
            @RequestParam("weekStart") String weekStart,
            @RequestParam(value = "userId", required = false) UUID userId,
            @AuthenticationPrincipal UserPrincipal principal) {
        return weeklyPlanService.getWeeklyPlanDetail(userId, LocalDate.parse(weekStart), principal.id());
    }

    @GetMapping("/history")
    public List<Map<String, Object>> getUserWeeklyPlans(
            @RequestParam(value = "userId", required = false) UUID userId,
            @AuthenticationPrincipal UserPrincipal principal) {
        UUID targetUserId = userId != null ? userId : principal.id();
        return weeklyPlanService.getUserWeeklyPlans(targetUserId);
    }

    @GetMapping("/analytics")
    public PersonalAnalyticsResponse getPersonalAnalytics(
            @AuthenticationPrincipal UserPrincipal principal) {
        return personalAnalyticsService.getPersonalAnalytics(principal.id());
    }

    @GetMapping("/diff")
    public WeekDiffResponse getWeekDiff(
            @RequestParam("weekA") String weekA,
            @RequestParam("weekB") String weekB,
            @AuthenticationPrincipal UserPrincipal principal) {
        return weekDiffService.diff(principal.id(), LocalDate.parse(weekA), LocalDate.parse(weekB));
    }
}
