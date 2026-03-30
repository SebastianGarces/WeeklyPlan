package com.weeklycommit.service;

import com.weeklycommit.dto.request.CreateCommitRequest;
import com.weeklycommit.dto.request.ReconcileCommitRequest;
import com.weeklycommit.dto.request.UpdateCommitRequest;
import com.weeklycommit.entity.WeeklyCommit;
import com.weeklycommit.entity.WeeklyPlan;
import com.weeklycommit.entity.enums.ChessCategory;
import com.weeklycommit.entity.enums.EffortSize;
import com.weeklycommit.entity.enums.ReconciliationStatus;
import com.weeklycommit.entity.enums.WeekStatus;
import com.weeklycommit.exception.BadRequestException;
import com.weeklycommit.exception.ForbiddenException;
import com.weeklycommit.exception.ResourceNotFoundException;
import com.weeklycommit.repository.WeeklyCommitRepository;
import com.weeklycommit.repository.WeeklyPlanRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Service
@RequiredArgsConstructor
public class WeeklyCommitService {

    private final WeeklyCommitRepository weeklyCommitRepository;
    private final WeeklyPlanRepository weeklyPlanRepository;

    @Transactional
    public WeeklyCommit createCommit(CreateCommitRequest request, UUID userId) {
        WeeklyPlan plan = weeklyPlanRepository.findById(request.weeklyPlanId())
                .orElseThrow(() -> new ResourceNotFoundException("Plan not found"));

        if (!plan.getUserId().equals(userId)) throw new ForbiddenException();
        if (plan.getStatus() != WeekStatus.draft) {
            throw new BadRequestException("Plan must be in DRAFT state");
        }

        int maxPriority = weeklyCommitRepository.findMaxPriorityByPlanId(plan.getId());

        WeeklyCommit commit = new WeeklyCommit();
        commit.setWeeklyPlanId(plan.getId());
        commit.setTitle(request.title());
        commit.setDescription(request.description());
        commit.setOutcomeId(request.outcomeId());
        commit.setPriority(maxPriority + 1);

        if (request.chessCategory() != null) {
            commit.setChessCategory(ChessCategory.valueOf(request.chessCategory()));
        }
        if (request.effortSize() != null) {
            commit.setEffortSize(EffortSize.valueOf(request.effortSize()));
        }

        return weeklyCommitRepository.save(commit);
    }

    @Transactional
    public WeeklyCommit updateCommit(UUID commitId, UpdateCommitRequest request, UUID userId) {
        WeeklyCommit commit = weeklyCommitRepository.findById(commitId)
                .orElseThrow(() -> new ResourceNotFoundException("Commit not found"));

        WeeklyPlan plan = weeklyPlanRepository.findById(commit.getWeeklyPlanId())
                .orElseThrow(() -> new ResourceNotFoundException("Plan not found"));

        if (!plan.getUserId().equals(userId)) throw new ForbiddenException();
        if (plan.getStatus() != WeekStatus.draft) {
            throw new BadRequestException("Plan must be in DRAFT state");
        }

        if (request.title() != null) commit.setTitle(request.title());
        if (request.description() != null) commit.setDescription(request.description());
        if (request.outcomeId() != null) commit.setOutcomeId(request.outcomeId());
        if (request.priority() != null) commit.setPriority(request.priority());
        if (request.chessCategory() != null) {
            commit.setChessCategory(ChessCategory.valueOf(request.chessCategory()));
        }
        if (request.effortSize() != null) {
            commit.setEffortSize(EffortSize.valueOf(request.effortSize()));
        }

        return weeklyCommitRepository.save(commit);
    }

    @Transactional
    public void deleteCommit(UUID commitId, UUID userId) {
        WeeklyCommit commit = weeklyCommitRepository.findById(commitId)
                .orElseThrow(() -> new ResourceNotFoundException("Commit not found"));

        WeeklyPlan plan = weeklyPlanRepository.findById(commit.getWeeklyPlanId())
                .orElseThrow(() -> new ResourceNotFoundException("Plan not found"));

        if (!plan.getUserId().equals(userId)) throw new ForbiddenException();
        if (plan.getStatus() != WeekStatus.draft) {
            throw new BadRequestException("Plan must be in DRAFT state");
        }

        weeklyCommitRepository.delete(commit);
    }

    @Transactional
    public void reorderCommits(UUID planId, List<UUID> commitIds, UUID userId) {
        WeeklyPlan plan = weeklyPlanRepository.findById(planId)
                .orElseThrow(() -> new ResourceNotFoundException("Plan not found"));

        if (!plan.getUserId().equals(userId)) throw new ForbiddenException();
        if (plan.getStatus() != WeekStatus.draft) {
            throw new BadRequestException("Plan must be in DRAFT state");
        }

        for (int i = 0; i < commitIds.size(); i++) {
            WeeklyCommit commit = weeklyCommitRepository.findById(commitIds.get(i))
                    .orElseThrow(() -> new ResourceNotFoundException("Commit not found"));
            commit.setPriority(i + 1);
            weeklyCommitRepository.save(commit);
        }
    }

    @Transactional
    public WeeklyCommit reconcileCommit(UUID commitId, ReconcileCommitRequest request, UUID userId) {
        WeeklyCommit commit = weeklyCommitRepository.findById(commitId)
                .orElseThrow(() -> new ResourceNotFoundException("Commit not found"));

        WeeklyPlan plan = weeklyPlanRepository.findById(commit.getWeeklyPlanId())
                .orElseThrow(() -> new ResourceNotFoundException("Plan not found"));

        if (!plan.getUserId().equals(userId)) throw new ForbiddenException();
        if (plan.getStatus() != WeekStatus.reconciling) {
            throw new BadRequestException("Plan must be in RECONCILING state");
        }

        commit.setReconciliationStatus(ReconciliationStatus.valueOf(request.reconciliationStatus()));
        if (request.reconciliationNotes() != null) {
            commit.setReconciliationNotes(request.reconciliationNotes());
        }
        if (request.carryForward() != null) {
            commit.setCarryForward(request.carryForward());
        }

        return weeklyCommitRepository.save(commit);
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> getCarryForwardChain(UUID commitId) {
        List<Map<String, Object>> chain = new ArrayList<>();
        int depth = 0;

        WeeklyCommit current = weeklyCommitRepository.findById(commitId).orElse(null);

        while (current != null) {
            Map<String, Object> entry = new LinkedHashMap<>();
            entry.put("id", current.getId().toString());
            entry.put("title", current.getTitle());
            entry.put("reconciliationStatus", current.getReconciliationStatus() != null
                    ? current.getReconciliationStatus().name() : null);
            entry.put("reconciliationNotes", current.getReconciliationNotes());
            entry.put("depth", depth);

            // Resolve weekStartDate from the plan
            weeklyPlanRepository.findById(current.getWeeklyPlanId()).ifPresent(plan ->
                    entry.put("weekStartDate", plan.getWeekStartDate().toString()));

            chain.add(entry);
            depth++;

            // Walk back the chain
            if (current.getCarriedForwardFromId() != null) {
                current = weeklyCommitRepository.findById(current.getCarriedForwardFromId()).orElse(null);
            } else {
                current = null;
            }
        }

        return chain;
    }
}
