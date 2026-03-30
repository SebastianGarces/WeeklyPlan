package com.weeklycommit.dto.response;

public record AuthResponse(
        String token,
        UserInfo user
) {
    public record UserInfo(
            String id,
            String name,
            String email,
            String role
    ) {}
}
