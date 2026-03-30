package com.weeklycommit.controller;

import com.weeklycommit.dto.request.CreateCommitRequest;
import com.weeklycommit.dto.request.ReconcileCommitRequest;
import com.weeklycommit.dto.request.ReorderCommitsRequest;
import com.weeklycommit.dto.request.UpdateCommitRequest;
import com.weeklycommit.security.UserPrincipal;
import com.weeklycommit.service.WeeklyCommitService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/commits")
@RequiredArgsConstructor
public class WeeklyCommitController {

    private final WeeklyCommitService weeklyCommitService;

    @PostMapping
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void createCommit(
            @Valid @RequestBody CreateCommitRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {
        weeklyCommitService.createCommit(request, principal.id());
    }

    @PatchMapping("/{commitId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void updateCommit(
            @PathVariable UUID commitId,
            @RequestBody UpdateCommitRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {
        weeklyCommitService.updateCommit(commitId, request, principal.id());
    }

    @DeleteMapping("/{commitId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteCommit(
            @PathVariable UUID commitId,
            @AuthenticationPrincipal UserPrincipal principal) {
        weeklyCommitService.deleteCommit(commitId, principal.id());
    }

    @PutMapping("/reorder")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void reorderCommits(
            @Valid @RequestBody ReorderCommitsRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {
        weeklyCommitService.reorderCommits(request.planId(), request.commitIds(), principal.id());
    }

    @PatchMapping("/{commitId}/reconcile")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void reconcileCommit(
            @PathVariable UUID commitId,
            @Valid @RequestBody ReconcileCommitRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {
        weeklyCommitService.reconcileCommit(commitId, request, principal.id());
    }

    @GetMapping("/{commitId}/carry-chain")
    public List<Map<String, Object>> getCarryForwardChain(@PathVariable UUID commitId) {
        return weeklyCommitService.getCarryForwardChain(commitId);
    }
}
