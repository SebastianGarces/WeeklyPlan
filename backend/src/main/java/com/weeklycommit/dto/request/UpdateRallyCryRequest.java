package com.weeklycommit.dto.request;

public record UpdateRallyCryRequest(
        String name,
        String description,
        Boolean isActive,
        Integer sortOrder
) {}
