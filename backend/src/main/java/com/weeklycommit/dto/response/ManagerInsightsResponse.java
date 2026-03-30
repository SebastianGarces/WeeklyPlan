package com.weeklycommit.dto.response;

import java.util.List;

public record ManagerInsightsResponse(
        List<Insight> insights,
        String generatedAt
) {
    public record Insight(
            String category,
            String severity,
            String message,
            String detail
    ) {}
}
