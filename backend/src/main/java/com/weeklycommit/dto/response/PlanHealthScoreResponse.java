package com.weeklycommit.dto.response;

import java.util.List;

public record PlanHealthScoreResponse(
        int score,
        String grade,
        List<HealthInsight> insights,
        String summary
) {
    public record HealthInsight(
            String category,
            String message,
            String impact
    ) {}
}
