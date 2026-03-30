package com.weeklycommit.dto.request;

import java.util.UUID;

public record UpdateCommitRequest(
        String title,
        String description,
        UUID outcomeId,
        String chessCategory,
        Integer priority,
        String effortSize
) {}
