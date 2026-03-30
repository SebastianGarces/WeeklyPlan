package com.weeklycommit.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.util.UUID;

public record CreateCommitRequest(
        @NotNull UUID weeklyPlanId,
        @NotBlank String title,
        String description,
        UUID outcomeId,
        String chessCategory,
        String effortSize
) {}
