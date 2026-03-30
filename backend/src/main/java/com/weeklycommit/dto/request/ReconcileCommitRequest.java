package com.weeklycommit.dto.request;

import jakarta.validation.constraints.NotBlank;

public record ReconcileCommitRequest(
        @NotBlank String reconciliationStatus,
        String reconciliationNotes,
        Boolean carryForward
) {}
