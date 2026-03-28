package com.weeklycommit.dto.response;

import java.util.List;

public record PersonalAnalyticsResponse(
        List<WeeklyHistoryEntry> weeklyHistory,
        int streakCount,
        int averageCompletion,
        int averageAlignment,
        int totalCommitsAllTime,
        List<TopOutcome> topOutcomes,
        List<FocusTrendEntry> focusTrend
) {
    public record WeeklyHistoryEntry(
            String weekStartDate,
            int commitCount,
            int completionPct,
            int alignmentPct,
            int carryForwardCount,
            FocusDistribution focusDistribution
    ) {}

    public record FocusDistribution(
            int strategic,
            int operational,
            int development
    ) {}

    public record TopOutcome(
            String outcomeId,
            String outcomeName,
            long count
    ) {}

    public record FocusTrendEntry(
            String weekStartDate,
            int strategicPct,
            int operationalPct,
            int developmentPct
    ) {}
}
