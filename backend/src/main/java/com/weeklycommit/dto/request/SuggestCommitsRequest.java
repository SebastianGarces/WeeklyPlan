package com.weeklycommit.dto.request;

import jakarta.validation.constraints.NotNull;

import java.util.UUID;

public record SuggestCommitsRequest(
        @NotNull UUID weeklyPlanId,
        String context
) {}
