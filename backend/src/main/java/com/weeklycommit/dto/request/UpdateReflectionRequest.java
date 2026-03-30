package com.weeklycommit.dto.request;

import jakarta.validation.constraints.NotNull;

public record UpdateReflectionRequest(
        @NotNull String notes
) {}
