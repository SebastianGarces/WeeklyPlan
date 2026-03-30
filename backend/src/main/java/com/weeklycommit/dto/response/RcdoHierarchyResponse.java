package com.weeklycommit.dto.response;

import java.util.List;

public record RcdoHierarchyResponse(
        String id,
        String name,
        String description,
        boolean isActive,
        int sortOrder,
        List<DefiningObjectiveResponse> definingObjectives
) {
    public record DefiningObjectiveResponse(
            String id,
            String rallyCryId,
            String name,
            String description,
            int sortOrder,
            List<OutcomeResponse> outcomes
    ) {}

    public record OutcomeResponse(
            String id,
            String definingObjectiveId,
            String name,
            String description,
            int sortOrder
    ) {}
}
