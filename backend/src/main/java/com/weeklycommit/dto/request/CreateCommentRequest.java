package com.weeklycommit.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.util.UUID;

public record CreateCommentRequest(
        @NotNull UUID weeklyPlanId,
        @NotBlank String content
) {}
