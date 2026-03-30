package com.weeklycommit.service;

import com.weeklycommit.entity.WeeklyCommit;
import com.weeklycommit.entity.WeeklyPlan;
import com.weeklycommit.entity.enums.WeekStatus;
import com.weeklycommit.exception.BadRequestException;
import com.weeklycommit.exception.ForbiddenException;
import com.weeklycommit.exception.ResourceNotFoundException;
import com.weeklycommit.repository.WeeklyCommitRepository;
import com.weeklycommit.repository.WeeklyPlanRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class WeeklyPlanService {

    private final WeeklyPlanRepository weeklyPlanRepository;
    private final WeeklyCommitRepository weeklyCommitRepository;

    @Transactional
    public WeeklyPlan getOrCreateWeeklyPlan(UUID userId, LocalDate weekStartDate) {
        return weeklyPlanRepository.findWithFullTree(userId, weekStartDate)
                .orElseGet(() -> {
                    WeeklyPlan plan = new WeeklyPlan();
                    plan.setUserId(userId);
                    plan.setWeekStartDate(weekStartDate);
                    plan.setStatus(WeekStatus.draft);
                    return weeklyPlanRepository.save(plan);
                });
    }

    @Transactional(readOnly = true)
    public WeeklyPlan getWeeklyPlan(UUID userId, LocalDate weekStartDate) {
        return weeklyPlanRepository.findWithFullTree(userId, weekStartDate).orElse(null);
    }

    @Transactional
    public WeeklyPlan lockWeeklyPlan(UUID planId, UUID userId) {
        WeeklyPlan plan = weeklyPlanRepository.findByIdWithCommits(planId)
                .orElseThrow(() -> new ResourceNotFoundException("Plan not found"));

        if (!plan.getUserId().equals(userId)) throw new ForbiddenException();
        if (plan.getStatus() != WeekStatus.draft) {
            throw new BadRequestException("Plan must be in DRAFT state to lock");
        }
        if (plan.getCommits().isEmpty()) {
            throw new BadRequestException("Plan must have at least 1 commit");
        }
        boolean missingOutcome = plan.getCommits().stream().anyMatch(c -> c.getOutcomeId() == null);
        if (missingOutcome) {
            throw new BadRequestException("All commits must have an RCDO link");
        }

        plan.setStatus(WeekStatus.locked);
        plan.setLockedAt(Instant.now());
        return weeklyPlanRepository.save(plan);
    }

    @Transactional
    public WeeklyPlan startReconciliation(UUID planId, UUID userId) {
        WeeklyPlan plan = weeklyPlanRepository.findById(planId)
                .orElseThrow(() -> new ResourceNotFoundException("Plan not found"));

        if (!plan.getUserId().equals(userId)) throw new ForbiddenException();
        if (plan.getStatus() != WeekStatus.locked) {
            throw new BadRequestException("Plan must be in LOCKED state");
        }

        plan.setStatus(WeekStatus.reconciling);
        return weeklyPlanRepository.save(plan);
    }

    @Transactional
    public WeeklyPlan finalizeReconciliation(UUID planId, UUID userId) {
        WeeklyPlan plan = weeklyPlanRepository.findByIdWithCommits(planId)
                .orElseThrow(() -> new ResourceNotFoundException("Plan not found"));

        if (!plan.getUserId().equals(userId)) throw new ForbiddenException();
        if (plan.getStatus() != WeekStatus.reconciling) {
            throw new BadRequestException("Plan must be in RECONCILING state");
        }

        boolean allReconciled = plan.getCommits().stream()
                .allMatch(c -> c.getReconciliationStatus() != null);
        if (!allReconciled) {
            throw new BadRequestException("All commits must be reconciled");
        }

        plan.setStatus(WeekStatus.reconciled);
        plan.setReconciledAt(Instant.now());
        weeklyPlanRepository.save(plan);

        // Carry forward logic
        List<WeeklyCommit> carryItems = plan.getCommits().stream()
                .filter(WeeklyCommit::isCarryForward)
                .toList();

        if (!carryItems.isEmpty()) {
            LocalDate nextWeek = plan.getWeekStartDate().plusDays(7);

            WeeklyPlan nextPlan = weeklyPlanRepository
                    .findByUserIdAndWeekStartDate(plan.getUserId(), nextWeek)
                    .orElseGet(() -> {
                        WeeklyPlan np = new WeeklyPlan();
                        np.setUserId(plan.getUserId());
                        np.setWeekStartDate(nextWeek);
                        np.setStatus(WeekStatus.draft);
                        return weeklyPlanRepository.save(np);
                    });

            int maxPriority = weeklyCommitRepository.findMaxPriorityByPlanId(nextPlan.getId());

            for (WeeklyCommit commit : carryItems) {
                maxPriority++;
                WeeklyCommit carried = new WeeklyCommit();
                carried.setWeeklyPlanId(nextPlan.getId());
                carried.setTitle(commit.getTitle());
                carried.setDescription(commit.getDescription());
                carried.setOutcomeId(commit.getOutcomeId());
                carried.setChessCategory(commit.getChessCategory());
                carried.setEffortSize(commit.getEffortSize());
                carried.setPriority(maxPriority);
                carried.setCarriedForwardFromId(commit.getId());
                carried.setCarryForwardCount(commit.getCarryForwardCount() + 1);
                weeklyCommitRepository.save(carried);
            }
        }

        return plan;
    }

    @Transactional
    public WeeklyPlan updatePlanReflection(UUID planId, UUID userId, String notes) {
        WeeklyPlan plan = weeklyPlanRepository.findById(planId)
                .orElseThrow(() -> new ResourceNotFoundException("Plan not found"));

        if (!plan.getUserId().equals(userId)) throw new ForbiddenException();
        if (plan.getStatus() != WeekStatus.reconciling) {
            throw new BadRequestException("Plan must be in RECONCILING state");
        }

        plan.setReflectionNotes(notes);
        return weeklyPlanRepository.save(plan);
    }

    @Transactional(readOnly = true)
    public WeeklyPlan getWeeklyPlanDetail(UUID userId, LocalDate weekStartDate, UUID requesterId) {
        UUID targetUserId = userId != null ? userId : requesterId;
        return weeklyPlanRepository.findWithFullTree(targetUserId, weekStartDate).orElse(null);
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> getUserWeeklyPlans(UUID targetUserId) {
        var plans = weeklyPlanRepository.findByUserIdOrderByWeekStartDateDesc(targetUserId);

        return plans.stream().map(plan -> {
            var commits = weeklyCommitRepository.findByWeeklyPlanId(plan.getId());
            int total = commits.size();
            long done = commits.stream().filter(c -> c.getReconciliationStatus() != null &&
                    c.getReconciliationStatus().name().equals("done")).count();
            long aligned = commits.stream().filter(c -> c.getOutcomeId() != null).count();
            long partial = commits.stream().filter(c -> c.getReconciliationStatus() != null &&
                    c.getReconciliationStatus().name().equals("partial")).count();

            int completionPct = total > 0 ? (int) Math.round((double) done / total * 100) : 0;
            int alignmentPct = total > 0 ? (int) Math.round((double) aligned / total * 100) : 0;

            String summary = total > 0
                    ? total + " commits · " + done + " done" + (partial > 0 ? ", " + partial + " partial" : "")
                    : "No commits";

            return Map.<String, Object>of(
                    "id", plan.getId().toString(),
                    "weekStartDate", plan.getWeekStartDate().toString(),
                    "status", plan.getStatus().name(),
                    "commitCount", total,
                    "completionPercentage", completionPct,
                    "alignmentPercentage", alignmentPct,
                    "summary", summary
            );
        }).toList();
    }
}
