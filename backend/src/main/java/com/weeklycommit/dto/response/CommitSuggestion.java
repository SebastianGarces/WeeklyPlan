package com.weeklycommit.dto.response;

public record CommitSuggestion(
        String title,
        String description,
        String outcomeId,
        String outcomeName,
        String chessCategory,
        String effortSize,
        String rationale
) {}
