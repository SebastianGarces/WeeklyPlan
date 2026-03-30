package com.weeklycommit.dto.request;

import jakarta.validation.constraints.NotBlank;

public record CreateRallyCryRequest(
        @NotBlank String name,
        String description
) {}
