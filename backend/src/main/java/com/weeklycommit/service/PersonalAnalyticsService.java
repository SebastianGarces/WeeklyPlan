package com.weeklycommit.service;

import com.weeklycommit.dto.response.PersonalAnalyticsResponse;
import com.weeklycommit.dto.response.PersonalAnalyticsResponse.*;
import com.weeklycommit.entity.Outcome;
import com.weeklycommit.entity.WeeklyCommit;
import com.weeklycommit.entity.WeeklyPlan;
import com.weeklycommit.entity.enums.ChessCategory;
import com.weeklycommit.entity.enums.ReconciliationStatus;
import com.weeklycommit.entity.enums.WeekStatus;
import com.weeklycommit.repository.OutcomeRepository;
import com.weeklycommit.repository.WeeklyCommitRepository;
import com.weeklycommit.repository.WeeklyPlanRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PersonalAnalyticsService {

    private final WeeklyPlanRepository weeklyPlanRepository;
    private final WeeklyCommitRepository weeklyCommitRepository;
    private final OutcomeRepository outcomeRepository;

    @Transactional(readOnly = true)
    public PersonalAnalyticsResponse getPersonalAnalytics(UUID userId) {
        List<WeeklyPlan> allPlans = weeklyPlanRepository.findByUserIdOrderByWeekStartDateDesc(userId);

        if (allPlans.isEmpty()) {
            return new PersonalAnalyticsResponse(
                    Collections.emptyList(), 0, 0, 0, 0,
                    Collections.emptyList(), Collections.emptyList()
            );
        }

        // Load all commits per plan
        Map<UUID, List<WeeklyCommit>> commitsByPlan = new LinkedHashMap<>();
        int totalCommitsAllTime = 0;
        for (WeeklyPlan plan : allPlans) {
            List<WeeklyCommit> commits = weeklyCommitRepository.findByWeeklyPlanId(plan.getId());
            commitsByPlan.put(plan.getId(), commits);
            totalCommitsAllTime += commits.size();
        }

        // Weekly history (limit 12, most recent first)
        List<WeeklyHistoryEntry> weeklyHistory = allPlans.stream()
                .limit(12)
                .map(plan -> buildWeeklyHistoryEntry(plan, commitsByPlan.get(plan.getId())))
                .toList();

        // Streak: consecutive reconciled weeks with >= 80% completion, from most recent
        int streakCount = computeStreak(allPlans, commitsByPlan);

        // Averages across reconciled plans only
        List<WeeklyPlan> reconciledPlans = allPlans.stream()
                .filter(p -> p.getStatus() == WeekStatus.reconciled)
                .toList();

        int averageCompletion = computeAverageCompletion(reconciledPlans, commitsByPlan);
        int averageAlignment = computeAverageAlignment(reconciledPlans, commitsByPlan);

        // Top outcomes across all plans
        List<TopOutcome> topOutcomes = computeTopOutcomes(commitsByPlan);

        // Focus trend: last 4 weeks
        List<FocusTrendEntry> focusTrend = allPlans.stream()
                .limit(4)
                .map(plan -> buildFocusTrendEntry(plan, commitsByPlan.get(plan.getId())))
                .collect(Collectors.toCollection(ArrayList::new));
        Collections.reverse(focusTrend); // oldest first

        return new PersonalAnalyticsResponse(
                weeklyHistory,
                streakCount,
                averageCompletion,
                averageAlignment,
                totalCommitsAllTime,
                topOutcomes,
                focusTrend
        );
    }

    private WeeklyHistoryEntry buildWeeklyHistoryEntry(WeeklyPlan plan, List<WeeklyCommit> commits) {
        int total = commits.size();
        long done = commits.stream()
                .filter(c -> c.getReconciliationStatus() == ReconciliationStatus.done)
                .count();
        long aligned = commits.stream()
                .filter(c -> c.getOutcomeId() != null)
                .count();
        long carryForward = commits.stream()
                .filter(c -> c.getCarriedForwardFromId() != null)
                .count();

        int completionPct = total > 0 ? (int) Math.round((double) done / total * 100) : 0;
        int alignmentPct = total > 0 ? (int) Math.round((double) aligned / total * 100) : 0;

        long strategic = commits.stream().filter(c -> c.getChessCategory() == ChessCategory.strategic).count();
        long operational = commits.stream().filter(c -> c.getChessCategory() == ChessCategory.operational).count();
        long development = commits.stream().filter(c -> c.getChessCategory() == ChessCategory.development).count();

        return new WeeklyHistoryEntry(
                plan.getWeekStartDate().toString(),
                total,
                completionPct,
                alignmentPct,
                (int) carryForward,
                new FocusDistribution((int) strategic, (int) operational, (int) development)
        );
    }

    private int computeStreak(List<WeeklyPlan> plans, Map<UUID, List<WeeklyCommit>> commitsByPlan) {
        int streak = 0;
        for (WeeklyPlan plan : plans) {
            if (plan.getStatus() != WeekStatus.reconciled) continue;
            List<WeeklyCommit> commits = commitsByPlan.get(plan.getId());
            if (commits.isEmpty()) break;

            long done = commits.stream()
                    .filter(c -> c.getReconciliationStatus() == ReconciliationStatus.done)
                    .count();
            int completionPct = (int) Math.round((double) done / commits.size() * 100);

            if (completionPct >= 80) {
                streak++;
            } else {
                break;
            }
        }
        return streak;
    }

    private int computeAverageCompletion(List<WeeklyPlan> reconciledPlans, Map<UUID, List<WeeklyCommit>> commitsByPlan) {
        if (reconciledPlans.isEmpty()) return 0;

        int totalPct = 0;
        for (WeeklyPlan plan : reconciledPlans) {
            List<WeeklyCommit> commits = commitsByPlan.get(plan.getId());
            if (commits.isEmpty()) continue;
            long done = commits.stream()
                    .filter(c -> c.getReconciliationStatus() == ReconciliationStatus.done)
                    .count();
            totalPct += (int) Math.round((double) done / commits.size() * 100);
        }
        return totalPct / reconciledPlans.size();
    }

    private int computeAverageAlignment(List<WeeklyPlan> reconciledPlans, Map<UUID, List<WeeklyCommit>> commitsByPlan) {
        if (reconciledPlans.isEmpty()) return 0;

        int totalPct = 0;
        for (WeeklyPlan plan : reconciledPlans) {
            List<WeeklyCommit> commits = commitsByPlan.get(plan.getId());
            if (commits.isEmpty()) continue;
            long aligned = commits.stream()
                    .filter(c -> c.getOutcomeId() != null)
                    .count();
            totalPct += (int) Math.round((double) aligned / commits.size() * 100);
        }
        return totalPct / reconciledPlans.size();
    }

    private List<TopOutcome> computeTopOutcomes(Map<UUID, List<WeeklyCommit>> commitsByPlan) {
        Map<UUID, Long> outcomeCounts = new LinkedHashMap<>();

        for (List<WeeklyCommit> commits : commitsByPlan.values()) {
            for (WeeklyCommit c : commits) {
                if (c.getOutcomeId() != null) {
                    outcomeCounts.merge(c.getOutcomeId(), 1L, Long::sum);
                }
            }
        }

        // Get top 5 outcome IDs sorted by count
        List<UUID> topIds = outcomeCounts.entrySet().stream()
                .sorted(Map.Entry.<UUID, Long>comparingByValue().reversed())
                .limit(5)
                .map(Map.Entry::getKey)
                .toList();

        // Fetch outcome names
        Map<UUID, String> outcomeNames = new HashMap<>();
        for (UUID id : topIds) {
            outcomeRepository.findById(id).ifPresent(o -> outcomeNames.put(id, o.getName()));
        }

        return topIds.stream()
                .map(id -> new TopOutcome(
                        id.toString(),
                        outcomeNames.getOrDefault(id, "Unknown"),
                        outcomeCounts.get(id)
                ))
                .toList();
    }

    private FocusTrendEntry buildFocusTrendEntry(WeeklyPlan plan, List<WeeklyCommit> commits) {
        int total = commits.size();
        if (total == 0) {
            return new FocusTrendEntry(plan.getWeekStartDate().toString(), 0, 0, 0);
        }

        long strategic = commits.stream().filter(c -> c.getChessCategory() == ChessCategory.strategic).count();
        long operational = commits.stream().filter(c -> c.getChessCategory() == ChessCategory.operational).count();
        long development = commits.stream().filter(c -> c.getChessCategory() == ChessCategory.development).count();

        return new FocusTrendEntry(
                plan.getWeekStartDate().toString(),
                (int) Math.round((double) strategic / total * 100),
                (int) Math.round((double) operational / total * 100),
                (int) Math.round((double) development / total * 100)
        );
    }
}
