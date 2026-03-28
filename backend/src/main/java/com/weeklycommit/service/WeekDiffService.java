package com.weeklycommit.service;

import com.weeklycommit.dto.response.WeekDiffResponse;
import com.weeklycommit.dto.response.WeekDiffResponse.*;
import com.weeklycommit.entity.WeeklyCommit;
import com.weeklycommit.entity.WeeklyPlan;
import com.weeklycommit.entity.enums.EffortSize;
import com.weeklycommit.entity.enums.ReconciliationStatus;
import com.weeklycommit.repository.WeeklyCommitRepository;
import com.weeklycommit.repository.WeeklyPlanRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.*;

@Service
@RequiredArgsConstructor
public class WeekDiffService {

    private final WeeklyPlanRepository weeklyPlanRepository;
    private final WeeklyCommitRepository weeklyCommitRepository;

    @Transactional(readOnly = true)
    public WeekDiffResponse diff(UUID userId, LocalDate weekADate, LocalDate weekBDate) {
        Optional<WeeklyPlan> planAOpt = weeklyPlanRepository.findByUserIdAndWeekStartDate(userId, weekADate);
        Optional<WeeklyPlan> planBOpt = weeklyPlanRepository.findByUserIdAndWeekStartDate(userId, weekBDate);

        List<WeeklyCommit> commitsA = planAOpt
                .map(p -> weeklyCommitRepository.findByWeeklyPlanId(p.getId()))
                .orElse(Collections.emptyList());
        List<WeeklyCommit> commitsB = planBOpt
                .map(p -> weeklyCommitRepository.findByWeeklyPlanId(p.getId()))
                .orElse(Collections.emptyList());

        WeekSummary summaryA = buildSummary(planAOpt.orElse(null), weekADate, commitsA);
        WeekSummary summaryB = buildSummary(planBOpt.orElse(null), weekBDate, commitsB);

        // Classify commits
        List<DiffCommit> carried = new ArrayList<>();
        List<DiffCommit> unchanged = new ArrayList<>();
        List<DiffCommit> added = new ArrayList<>();
        List<DiffCommit> removed = new ArrayList<>();

        // Track which weekA commits are accounted for
        Set<UUID> matchedA = new HashSet<>();

        // First pass: identify carried forward (weekB commit references weekA commit)
        Set<UUID> weekAIds = new HashSet<>();
        for (WeeklyCommit c : commitsA) {
            weekAIds.add(c.getId());
        }

        for (WeeklyCommit bCommit : commitsB) {
            if (bCommit.getCarriedForwardFromId() != null && weekAIds.contains(bCommit.getCarriedForwardFromId())) {
                carried.add(toDiffCommit(bCommit));
                matchedA.add(bCommit.getCarriedForwardFromId());
            }
        }

        // Second pass: title matching for unchanged (excluding already-carried)
        Set<String> carriedTitlesB = new HashSet<>();
        for (DiffCommit dc : carried) {
            carriedTitlesB.add(dc.title());
        }

        Map<String, WeeklyCommit> aTitleMap = new LinkedHashMap<>();
        for (WeeklyCommit c : commitsA) {
            if (!matchedA.contains(c.getId())) {
                aTitleMap.put(c.getTitle(), c);
            }
        }

        Set<String> matchedBTitles = new HashSet<>();
        for (WeeklyCommit bCommit : commitsB) {
            if (bCommit.getCarriedForwardFromId() != null && weekAIds.contains(bCommit.getCarriedForwardFromId())) {
                continue; // already classified as carried
            }
            if (aTitleMap.containsKey(bCommit.getTitle())) {
                unchanged.add(toDiffCommit(bCommit));
                matchedA.add(aTitleMap.get(bCommit.getTitle()).getId());
                matchedBTitles.add(bCommit.getTitle());
            }
        }

        // Added: weekB commits not matched
        for (WeeklyCommit bCommit : commitsB) {
            if (bCommit.getCarriedForwardFromId() != null && weekAIds.contains(bCommit.getCarriedForwardFromId())) {
                continue;
            }
            if (matchedBTitles.contains(bCommit.getTitle())) {
                continue;
            }
            added.add(toDiffCommit(bCommit));
        }

        // Removed: weekA commits not matched
        for (WeeklyCommit aCommit : commitsA) {
            if (!matchedA.contains(aCommit.getId())) {
                removed.add(toDiffCommit(aCommit));
            }
        }

        DiffMetrics metrics = new DiffMetrics(
                computeWeekMetrics(commitsA),
                computeWeekMetrics(commitsB)
        );

        return new WeekDiffResponse(summaryA, summaryB, added, removed, carried, unchanged, metrics);
    }

    private WeekSummary buildSummary(WeeklyPlan plan, LocalDate weekDate, List<WeeklyCommit> commits) {
        if (plan == null) {
            return new WeekSummary(weekDate.toString(), "none", 0);
        }
        return new WeekSummary(
                plan.getWeekStartDate().toString(),
                plan.getStatus().name(),
                commits.size()
        );
    }

    private DiffCommit toDiffCommit(WeeklyCommit c) {
        return new DiffCommit(
                c.getId().toString(),
                c.getTitle(),
                c.getChessCategory() != null ? c.getChessCategory().name() : null,
                c.getEffortSize() != null ? c.getEffortSize().name() : null,
                c.getReconciliationStatus() != null ? c.getReconciliationStatus().name() : null
        );
    }

    private WeekMetrics computeWeekMetrics(List<WeeklyCommit> commits) {
        if (commits.isEmpty()) {
            return new WeekMetrics(0, 0, new EffortBreakdown(0, 0, 0));
        }

        int total = commits.size();
        long done = commits.stream()
                .filter(c -> c.getReconciliationStatus() == ReconciliationStatus.done)
                .count();
        long aligned = commits.stream()
                .filter(c -> c.getOutcomeId() != null)
                .count();

        int completionPct = (int) Math.round((double) done / total * 100);
        int alignmentPct = (int) Math.round((double) aligned / total * 100);

        int small = (int) commits.stream().filter(c -> c.getEffortSize() == EffortSize.S).count();
        int medium = (int) commits.stream().filter(c -> c.getEffortSize() == EffortSize.M).count();
        int large = (int) commits.stream().filter(c -> c.getEffortSize() == EffortSize.L).count();

        return new WeekMetrics(completionPct, alignmentPct, new EffortBreakdown(small, medium, large));
    }
}
