package com.weeklycommit.security;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class JwtUtilTest {

    private JwtUtil jwtUtil;

    @BeforeEach
    void setUp() {
        jwtUtil = new JwtUtil("test-secret-key-that-is-long-enough-for-hmac-sha256", 86400000L);
    }

    @Test
    void generateTokenReturnsNonNull() {
        UUID userId = UUID.randomUUID();
        String token = jwtUtil.generateToken(userId, "test@example.com", "Test User", "member");
        assertThat(token).isNotNull().isNotEmpty();
    }

    @Test
    void validateTokenRoundTrips() {
        UUID userId = UUID.randomUUID();
        String token = jwtUtil.generateToken(userId, "test@example.com", "Test User", "manager");

        assertThat(jwtUtil.validateToken(token)).isTrue();
        assertThat(jwtUtil.getUserIdFromToken(token)).isEqualTo(userId);
        assertThat(jwtUtil.getEmailFromToken(token)).isEqualTo("test@example.com");
        assertThat(jwtUtil.getNameFromToken(token)).isEqualTo("Test User");
        assertThat(jwtUtil.getRoleFromToken(token)).isEqualTo("manager");
    }

    @Test
    void invalidTokenReturnsFalse() {
        assertThat(jwtUtil.validateToken("garbage.token.here")).isFalse();
    }

    @Test
    void expiredTokenReturnsFalse() {
        JwtUtil shortLived = new JwtUtil("test-secret-key-that-is-long-enough-for-hmac-sha256", -1000L);
        String token = shortLived.generateToken(UUID.randomUUID(), "e@e.com", "N", "member");
        assertThat(shortLived.validateToken(token)).isFalse();
    }
}
