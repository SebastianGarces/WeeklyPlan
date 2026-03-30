package com.weeklycommit.controller;

import com.weeklycommit.security.UserPrincipal;
import com.weeklycommit.service.ManagerService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/manager")
@RequiredArgsConstructor
public class ManagerController {

    private final ManagerService managerService;

    @GetMapping("/dashboard")
    public Map<String, Object> getTeamDashboard(
            @RequestParam("weekStart") String weekStart,
            @AuthenticationPrincipal UserPrincipal principal) {
        return managerService.getTeamDashboard(principal.id(), LocalDate.parse(weekStart));
    }

    @GetMapping("/team/{userId}")
    public Map<String, Object> getTeamMemberDetail(
            @PathVariable UUID userId,
            @AuthenticationPrincipal UserPrincipal principal) {
        return managerService.getTeamMemberDetail(principal.id(), userId);
    }

    @GetMapping("/report")
    public Map<String, Object> getWeeklyReport(
            @RequestParam("weekStart") String weekStart,
            @AuthenticationPrincipal UserPrincipal principal) {
        return managerService.getWeeklyReport(principal.id(), LocalDate.parse(weekStart));
    }
}
