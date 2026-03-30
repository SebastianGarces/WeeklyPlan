package com.weeklycommit.service;

import com.weeklycommit.entity.*;
import com.weeklycommit.entity.enums.ReconciliationStatus;
import com.weeklycommit.exception.ForbiddenException;
import com.weeklycommit.exception.ResourceNotFoundException;
import com.weeklycommit.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.*;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ManagerService {

    private final UserRepository userRepository;
    private final WeeklyPlanRepository weeklyPlanRepository;
    private final WeeklyCommitRepository weeklyCommitRepository;
    private final RallyCryRepository rallyCryRepository;

    public Map<String, Object> getTeamDashboard(UUID managerId, LocalDate weekStartDate) {
        List<User> directReports = userRepository.findByManagerId(managerId);

        if (directReports.isEmpty()) {
            return emptyDashboard(weekStartDate.toString());
        }

        List<UUID> reportIds = directReports.stream().map(User::getId).toList();
        List<WeeklyPlan> plans = weeklyPlanRepository.findByUserIdsAndWeekStartDate(reportIds, weekStartDate);

        // Load commits with outcomes for each plan
        List<RallyCry> allRallyCries = rallyCryRepository.findByIsActiveTrueOrderBySortOrderAsc();

        int totalCommits = 0, totalAligned = 0, totalDone = 0, totalCarryForward = 0;

        Map<UUID, String> memberNameMap = new HashMap<>();
        directReports.forEach(r -> memberNameMap.put(r.getId(), r.getName()));

        Map<UUID, Map<String, Object>> rcBuckets = new LinkedHashMap<>();
        for (RallyCry rc : allRallyCries) {
            Map<String, Object> bucket = new HashMap<>();
            bucket.put("commitCount", 0);
            bucket.put("members", new HashMap<UUID, Integer>());
            rcBuckets.put(rc.getId(), bucket);
        }
        int unalignedCount = 0;

        List<Map<String, Object>> members = new ArrayList<>();
        Map<String, Integer> effortPointMap = Map.of("S", 1, "M", 2, "L", 4);
        int capacityPoints = 0;
        int pendingReviewCount = 0;

        for (User member : directReports) {
            WeeklyPlan plan = plans.stream()
                    .filter(p -> p.getUserId().equals(member.getId()))
                    .findFirst().orElse(null);

            List<WeeklyCommit> commits = plan != null ? plan.getCommits() : List.of();
            int commitCount = commits.size();
            long aligned = commits.stream().filter(c -> c.getOutcomeId() != null).count();
            long done = commits.stream().filter(c -> c.getReconciliationStatus() == ReconciliationStatus.done).count();
            long carry = commits.stream().filter(WeeklyCommit::isCarryForward).count();

            totalCommits += commitCount;
            totalAligned += (int) aligned;
            totalDone += (int) done;
            totalCarryForward += (int) carry;

            if (plan != null && "locked".equals(plan.getStatus().name())) pendingReviewCount++;

            for (WeeklyCommit commit : commits) {
                capacityPoints += effortPointMap.getOrDefault(commit.getEffortSize().name(), 0);

                if (commit.getOutcome() != null && commit.getOutcome().getDefiningObjective() != null
                        && commit.getOutcome().getDefiningObjective().getRallyCry() != null) {
                    UUID rcId = commit.getOutcome().getDefiningObjective().getRallyCry().getId();
                    if (rcBuckets.containsKey(rcId)) {
                        @SuppressWarnings("unchecked")
                        Map<UUID, Integer> memberCounts = (Map<UUID, Integer>) rcBuckets.get(rcId).get("members");
                        rcBuckets.get(rcId).put("commitCount", (int) rcBuckets.get(rcId).get("commitCount") + 1);
                        memberCounts.merge(member.getId(), 1, Integer::sum);
                    } else {
                        unalignedCount++;
                    }
                } else {
                    unalignedCount++;
                }
            }

            members.add(Map.of(
                    "userId", member.getId().toString(),
                    "name", member.getName(),
                    "role", member.getRole().name(),
                    "status", plan != null ? plan.getStatus().name() : "no_plan",
                    "commitCount", commitCount,
                    "alignmentPercentage", commitCount > 0 ? Math.round((double) aligned / commitCount * 100) : 0,
                    "completionPercentage", commitCount > 0 ? Math.round((double) done / commitCount * 100) : 0
            ));
        }

        // RCDO distribution
        List<Map<String, Object>> rcDistList = new ArrayList<>();
        for (RallyCry rc : allRallyCries) {
            Map<String, Object> bucket = rcBuckets.get(rc.getId());
            int ccCount = (int) bucket.get("commitCount");
            @SuppressWarnings("unchecked")
            Map<UUID, Integer> memberCounts = (Map<UUID, Integer>) bucket.get("members");
            List<Map<String, Object>> memberList = memberCounts.entrySet().stream()
                    .map(e -> Map.<String, Object>of(
                            "userId", e.getKey().toString(),
                            "name", memberNameMap.getOrDefault(e.getKey(), "Unknown"),
                            "count", e.getValue()))
                    .toList();
            rcDistList.add(Map.of(
                    "id", rc.getId().toString(),
                    "name", rc.getName(),
                    "commitCount", ccCount,
                    "percentage", totalCommits > 0 ? Math.round((double) ccCount / totalCommits * 100) : 0,
                    "members", memberList));
        }

        // Trends: compare with previous week
        LocalDate prevWeek = weekStartDate.minusDays(7);
        List<WeeklyPlan> prevPlans = weeklyPlanRepository.findByUserIdsAndWeekStartDate(reportIds, prevWeek);
        int prevTotal = 0, prevAligned = 0, prevDone = 0, prevCarry = 0;
        for (WeeklyPlan pp : prevPlans) {
            var pCommits = pp.getCommits();
            prevTotal += pCommits.size();
            prevAligned += (int) pCommits.stream().filter(c -> c.getOutcomeId() != null).count();
            prevDone += (int) pCommits.stream().filter(c -> c.getReconciliationStatus() == ReconciliationStatus.done).count();
            prevCarry += (int) pCommits.stream().filter(WeeklyCommit::isCarryForward).count();
        }

        int currentRcdoAligned = totalCommits > 0 ? (int) Math.round((double) totalAligned / totalCommits * 100) : 0;
        int currentCompleted = totalCommits > 0 ? (int) Math.round((double) totalDone / totalCommits * 100) : 0;
        int prevRcdoAligned = prevTotal > 0 ? (int) Math.round((double) prevAligned / prevTotal * 100) : 0;
        int prevCompleted = prevTotal > 0 ? (int) Math.round((double) prevDone / prevTotal * 100) : 0;

        // Chronic carry-forwards (carried 2+ times)
        List<UUID> planIds = plans.stream().map(WeeklyPlan::getId).toList();
        List<WeeklyCommit> chronicCommits = planIds.isEmpty()
                ? List.of()
                : weeklyCommitRepository.findChronicCarryForwards(planIds, 2);

        List<Map<String, Object>> chronicCarryForwards = chronicCommits.stream().map(wc -> {
            Map<String, Object> entry = new HashMap<>();
            entry.put("commitTitle", wc.getTitle());
            entry.put("carryCount", wc.getCarryForwardCount());

            // Find member name from the plan
            UUID planUserId = plans.stream()
                    .filter(p -> p.getId().equals(wc.getWeeklyPlanId()))
                    .map(WeeklyPlan::getUserId)
                    .findFirst().orElse(null);
            entry.put("memberName", planUserId != null ? memberNameMap.getOrDefault(planUserId, "Unknown") : "Unknown");

            // Outcome info
            if (wc.getOutcomeId() != null) {
                entry.put("outcomeId", wc.getOutcomeId().toString());
                if (wc.getOutcome() != null) {
                    entry.put("outcomeName", wc.getOutcome().getName());
                }
            }

            return entry;
        }).toList();

        Map<String, Object> result = new HashMap<>();
        result.put("weekStartDate", weekStartDate.toString());
        result.put("totalCommits", totalCommits);
        result.put("rcdoAlignedPercentage", currentRcdoAligned);
        result.put("completedPercentage", currentCompleted);
        result.put("carryForwardCount", totalCarryForward);
        result.put("trends", Map.of(
                "totalCommits", totalCommits - prevTotal,
                "rcdoAligned", currentRcdoAligned - prevRcdoAligned,
                "completed", currentCompleted - prevCompleted,
                "carryForward", totalCarryForward - prevCarry
        ));
        result.put("pendingReviewCount", pendingReviewCount);
        result.put("capacityPoints", capacityPoints);
        result.put("members", members);
        result.put("rcdoDistribution", Map.of("rallyCries", rcDistList, "unalignedCount", unalignedCount));
        result.put("chronicCarryForwards", chronicCarryForwards);

        return result;
    }

    public Map<String, Object> getTeamMemberDetail(UUID managerId, UUID memberId) {
        User member = userRepository.findById(memberId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (!managerId.equals(member.getManagerId())) {
            throw new ForbiddenException();
        }

        List<WeeklyPlan> plans = weeklyPlanRepository.findByUserIdOrderByWeekStartDateDesc(memberId);

        // Eagerly fetch commits for each plan (needed for history stats)
        for (WeeklyPlan plan : plans) {
            plan.getCommits().size(); // force lazy load within transaction
        }

        // Load current week with full entity graph so all nested relationships are available
        WeeklyPlan currentWeekEntity = plans.isEmpty() ? null : plans.get(0);
        WeeklyPlan currentWeek = currentWeekEntity != null
                ? weeklyPlanRepository.findWithFullTree(memberId, currentWeekEntity.getWeekStartDate()).orElse(null)
                : null;

        // Build current week DTO within the transaction to avoid LazyInitializationException
        Map<String, Object> currentWeekDto = buildCurrentWeekDto(currentWeek);

        List<Map<String, Object>> history = plans.stream().map(plan -> {
            int total = plan.getCommits().size();
            long done = plan.getCommits().stream().filter(c -> c.getReconciliationStatus() == ReconciliationStatus.done).count();
            long aligned = plan.getCommits().stream().filter(c -> c.getOutcomeId() != null).count();
            long partial = plan.getCommits().stream().filter(c -> c.getReconciliationStatus() == ReconciliationStatus.partial).count();
            long carry = plan.getCommits().stream().filter(WeeklyCommit::isCarryForward).count();

            int completionPct = total > 0 ? (int) Math.round((double) done / total * 100) : 0;
            int alignmentPct = total > 0 ? (int) Math.round((double) aligned / total * 100) : 0;

            String summary = total > 0
                    ? total + " commits · " + done + " done" + (partial > 0 ? ", " + partial + " partial" : "") + (carry > 0 ? ", " + carry + " carry forward" : "")
                    : "No commits";

            return Map.<String, Object>of(
                    "id", plan.getId().toString(),
                    "weekStartDate", plan.getWeekStartDate().toString(),
                    "status", plan.getStatus().name(),
                    "commitCount", total,
                    "completionPercentage", completionPct,
                    "alignmentPercentage", alignmentPct,
                    "carryForwardCount", (int) carry,
                    "summary", summary
            );
        }).toList();

        // Focus distribution from current week
        var currentCommits = currentWeek != null ? currentWeek.getCommits() : List.<WeeklyCommit>of();
        int totalCurrent = currentCommits.size();
        long strategic = currentCommits.stream().filter(c -> "strategic".equals(c.getChessCategory().name())).count();
        long operational = currentCommits.stream().filter(c -> "operational".equals(c.getChessCategory().name())).count();
        long development = currentCommits.stream().filter(c -> "development".equals(c.getChessCategory().name())).count();

        Map<String, Object> focusDist = Map.of(
                "strategic", Map.of("count", (int) strategic, "percentage", totalCurrent > 0 ? Math.round((double) strategic / totalCurrent * 100) : 0),
                "operational", Map.of("count", (int) operational, "percentage", totalCurrent > 0 ? Math.round((double) operational / totalCurrent * 100) : 0),
                "development", Map.of("count", (int) development, "percentage", totalCurrent > 0 ? Math.round((double) development / totalCurrent * 100) : 0)
        );

        // Performance analytics from reconciled weeks
        var reconciledHistory = history.stream().filter(h -> "reconciled".equals(h.get("status"))).toList();
        int avgCompletion = reconciledHistory.isEmpty() ? 0 :
                (int) Math.round(reconciledHistory.stream().mapToInt(h -> (int) h.get("completionPercentage")).average().orElse(0));
        int avgAlignment = reconciledHistory.isEmpty() ? 0 :
                (int) Math.round(reconciledHistory.stream().mapToInt(h -> (int) h.get("alignmentPercentage")).average().orElse(0));
        int currentCompletion = history.isEmpty() ? 0 : (int) history.get(0).get("completionPercentage");
        int currentAlignment = history.isEmpty() ? 0 : (int) history.get(0).get("alignmentPercentage");

        return Map.of(
                "user", Map.of("id", member.getId().toString(), "name", member.getName(), "role", member.getRole().name()),
                "currentWeek", currentWeekDto,
                "history", history,
                "focusDistribution", focusDist,
                "performanceAnalytics", Map.of(
                        "avgCompletion", avgCompletion,
                        "avgAlignment", avgAlignment,
                        "currentCompletion", currentCompletion,
                        "currentAlignment", currentAlignment
                )
        );
    }

    private Map<String, Object> buildCurrentWeekDto(WeeklyPlan plan) {
        if (plan == null) return Map.of();

        List<Map<String, Object>> commitDtos = plan.getCommits().stream().map(c -> {
            Map<String, Object> dto = new HashMap<>();
            dto.put("id", c.getId().toString());
            dto.put("title", c.getTitle());
            dto.put("description", c.getDescription());
            dto.put("chessCategory", c.getChessCategory().name());
            dto.put("effortSize", c.getEffortSize().name());
            dto.put("priority", c.getPriority());
            dto.put("reconciliationStatus", c.getReconciliationStatus() != null ? c.getReconciliationStatus().name() : null);
            dto.put("reconciliationNotes", c.getReconciliationNotes());
            dto.put("carryForward", c.isCarryForward());
            dto.put("carryForwardCount", c.getCarryForwardCount());
            dto.put("carriedForwardFromId", c.getCarriedForwardFromId() != null ? c.getCarriedForwardFromId().toString() : null);

            if (c.getOutcome() != null) {
                var outcome = c.getOutcome();
                Map<String, Object> outcomeDto = new HashMap<>();
                outcomeDto.put("id", outcome.getId().toString());
                outcomeDto.put("name", outcome.getName());
                if (outcome.getDefiningObjective() != null) {
                    var dObj = outcome.getDefiningObjective();
                    Map<String, Object> doDto = new HashMap<>();
                    doDto.put("id", dObj.getId().toString());
                    doDto.put("name", dObj.getName());
                    if (dObj.getRallyCry() != null) {
                        doDto.put("rallyCry", Map.of("id", dObj.getRallyCry().getId().toString(), "name", dObj.getRallyCry().getName()));
                    }
                    outcomeDto.put("definingObjective", doDto);
                }
                dto.put("outcome", outcomeDto);
            }

            if (c.getCarriedForwardFrom() != null) {
                var src = c.getCarriedForwardFrom();
                Map<String, Object> cfDto = new HashMap<>();
                cfDto.put("id", src.getId().toString());
                cfDto.put("reconciliationNotes", src.getReconciliationNotes());
                try {
                    if (src.getWeeklyPlan() != null) {
                        cfDto.put("weeklyPlanSummary", Map.of("weekStartDate", src.getWeeklyPlan().getWeekStartDate().toString()));
                    }
                } catch (Exception ignored) {
                }
                dto.put("carriedForwardFrom", cfDto);
            }

            return dto;
        }).toList();

        Map<String, Object> dto = new HashMap<>();
        dto.put("id", plan.getId().toString());
        dto.put("weekStartDate", plan.getWeekStartDate().toString());
        dto.put("status", plan.getStatus().name());
        dto.put("commits", commitDtos);
        return dto;
    }

    @SuppressWarnings("unchecked")
    public Map<String, Object> getWeeklyReport(UUID managerId, LocalDate weekStart) {
        // Start from the existing dashboard data
        Map<String, Object> report = new HashMap<>(getTeamDashboard(managerId, weekStart));

        List<User> directReports = userRepository.findByManagerId(managerId);
        if (directReports.isEmpty()) {
            report.put("focusDistribution", Map.of(
                    "strategic", Map.of("count", 0, "percentage", 0),
                    "operational", Map.of("count", 0, "percentage", 0),
                    "development", Map.of("count", 0, "percentage", 0)
            ));
            return report;
        }

        // Augment each member entry with full commit details
        List<Map<String, Object>> members = (List<Map<String, Object>>) report.get("members");
        List<Map<String, Object>> augmentedMembers = new ArrayList<>();

        int totalStrategic = 0, totalOperational = 0, totalDevelopment = 0, totalAllCommits = 0;

        for (Map<String, Object> member : members) {
            UUID userId = UUID.fromString((String) member.get("userId"));

            // Load full plan with RCDO tree for this member
            Optional<WeeklyPlan> fullPlan = weeklyPlanRepository.findWithFullTree(userId, weekStart);
            Map<String, Object> currentWeekDto = buildCurrentWeekDto(fullPlan.orElse(null));

            Map<String, Object> augmented = new HashMap<>(member);
            augmented.put("commits", currentWeekDto.getOrDefault("commits", List.of()));

            augmentedMembers.add(augmented);

            // Count focus categories across all commits for team distribution
            if (fullPlan.isPresent()) {
                for (WeeklyCommit commit : fullPlan.get().getCommits()) {
                    totalAllCommits++;
                    switch (commit.getChessCategory().name()) {
                        case "strategic" -> totalStrategic++;
                        case "operational" -> totalOperational++;
                        case "development" -> totalDevelopment++;
                    }
                }
            }
        }

        report.put("members", augmentedMembers);

        // Team-wide focus distribution
        int finalTotal = totalAllCommits;
        report.put("focusDistribution", Map.of(
                "strategic", Map.of("count", totalStrategic, "percentage", finalTotal > 0 ? Math.round((double) totalStrategic / finalTotal * 100) : 0),
                "operational", Map.of("count", totalOperational, "percentage", finalTotal > 0 ? Math.round((double) totalOperational / finalTotal * 100) : 0),
                "development", Map.of("count", totalDevelopment, "percentage", finalTotal > 0 ? Math.round((double) totalDevelopment / finalTotal * 100) : 0)
        ));

        return report;
    }

    private Map<String, Object> emptyDashboard(String weekStartDate) {
        Map<String, Object> result = new HashMap<>();
        result.put("weekStartDate", weekStartDate);
        result.put("totalCommits", 0);
        result.put("rcdoAlignedPercentage", 0);
        result.put("completedPercentage", 0);
        result.put("carryForwardCount", 0);
        result.put("trends", Map.of("totalCommits", 0, "rcdoAligned", 0, "completed", 0, "carryForward", 0));
        result.put("pendingReviewCount", 0);
        result.put("capacityPoints", 0);
        result.put("members", List.of());
        result.put("rcdoDistribution", Map.of("rallyCries", List.of(), "unalignedCount", 0));
        result.put("chronicCarryForwards", List.of());
        return result;
    }
}
