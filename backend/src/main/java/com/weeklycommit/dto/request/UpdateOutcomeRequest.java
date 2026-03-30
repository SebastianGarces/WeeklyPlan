package com.weeklycommit.dto.request;

public record UpdateOutcomeRequest(
        String name,
        String description,
        Integer sortOrder
) {}
