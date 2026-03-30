package com.weeklycommit.dto.request;

public record UpdateDefiningObjectiveRequest(
        String name,
        String description,
        Integer sortOrder
) {}
