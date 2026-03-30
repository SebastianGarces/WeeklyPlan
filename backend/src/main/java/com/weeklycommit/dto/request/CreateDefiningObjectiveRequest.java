package com.weeklycommit.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.util.UUID;

public record CreateDefiningObjectiveRequest(
        @NotNull UUID rallyCryId,
        @NotBlank String name,
        String description
) {}
