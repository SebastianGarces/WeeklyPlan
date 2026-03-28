package com.weeklycommit.dto.request;

import jakarta.validation.constraints.NotNull;

import java.util.UUID;

public record PlanHealthScoreRequest(@NotNull UUID planId) {}
