package com.weeklycommit.dto.request;

import jakarta.validation.constraints.NotNull;

import java.util.List;
import java.util.UUID;

public record ReorderCommitsRequest(
        @NotNull UUID planId,
        @NotNull List<UUID> commitIds
) {}
