package com.weeklycommit.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.util.UUID;

public record CreateOutcomeRequest(
        @NotNull UUID definingObjectiveId,
        @NotBlank String name,
        String description
) {}
