package com.weeklycommit.dto.response;

import java.util.List;

public record WeekDiffResponse(
        WeekSummary weekA,
        WeekSummary weekB,
        List<DiffCommit> added,
        List<DiffCommit> removed,
        List<DiffCommit> carriedForward,
        List<DiffCommit> unchanged,
        DiffMetrics metrics
) {
    public record WeekSummary(
            String weekStartDate,
            String status,
            int commitCount
    ) {}

    public record DiffCommit(
            String id,
            String title,
            String chessCategory,
            String effortSize,
            String reconciliationStatus
    ) {}

    public record DiffMetrics(
            WeekMetrics weekA,
            WeekMetrics weekB
    ) {}

    public record WeekMetrics(
            int completionPct,
            int alignmentPct,
            EffortBreakdown effortBreakdown
    ) {}

    public record EffortBreakdown(
            int small,
            int medium,
            int large
    ) {}
}
