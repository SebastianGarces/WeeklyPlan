package com.weeklycommit.dto.response;

import java.util.List;

public record SuggestCommitsResponse(
        List<CommitSuggestion> suggestions,
        String summary
) {}
