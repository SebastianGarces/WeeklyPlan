package com.weeklycommit.integration;

import com.weeklycommit.entity.User;
import com.weeklycommit.entity.enums.UserRole;
import com.weeklycommit.test.IntegrationTestBase;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;

import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.UUID;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

class SecurityIntegrationTest extends IntegrationTestBase {

    private final String weekStart = "2026-03-16";

    @Test
    void memberCannotAccessManagerEndpoints() throws Exception {
        String token = registerAndGetToken("Member", "member-sec@example.com", "pass123");

        mockMvc.perform(get("/api/manager/dashboard")
                        .param("weekStart", weekStart)
                        .header("Authorization", authHeader(token)))
                .andExpect(status().isForbidden());
    }

    @Test
    void memberCannotAccessAdminEndpoints() throws Exception {
        String token = registerAndGetToken("Member", "member-admin@example.com", "pass123");

        mockMvc.perform(get("/api/admin/rcdo")
                        .header("Authorization", authHeader(token)))
                .andExpect(status().isForbidden());
    }

    @Test
    void managerCanAccessManagerEndpoints() throws Exception {
        // Create a manager user directly
        User manager = new User();
        manager.setEmail("manager-sec@example.com");
        manager.setName("Manager");
        manager.setPasswordHash("not-used");
        manager.setRole(UserRole.manager);
        manager = userRepository.save(manager);

        String token = jwtUtil.generateToken(manager.getId(), manager.getEmail(), manager.getName(), "manager");

        mockMvc.perform(get("/api/manager/dashboard")
                        .param("weekStart", weekStart)
                        .header("Authorization", authHeader(token)))
                .andExpect(status().isOk());
    }

    @Test
    void managerCanAccessAdminRcdoEndpoints() throws Exception {
        User manager = new User();
        manager.setEmail("manager-admin@example.com");
        manager.setName("Manager");
        manager.setPasswordHash("not-used");
        manager.setRole(UserRole.manager);
        manager = userRepository.save(manager);

        String token = jwtUtil.generateToken(manager.getId(), manager.getEmail(), manager.getName(), "manager");

        mockMvc.perform(get("/api/admin/rcdo")
                        .header("Authorization", authHeader(token)))
                .andExpect(status().isOk());
    }

    @Test
    void adminCanAccessManagerEndpoints() throws Exception {
        User admin = new User();
        admin.setEmail("admin-mgr@example.com");
        admin.setName("Admin");
        admin.setPasswordHash("not-used");
        admin.setRole(UserRole.admin);
        admin = userRepository.save(admin);

        String token = jwtUtil.generateToken(admin.getId(), admin.getEmail(), admin.getName(), "admin");

        mockMvc.perform(get("/api/manager/dashboard")
                        .param("weekStart", weekStart)
                        .header("Authorization", authHeader(token)))
                .andExpect(status().isOk());
    }

    @Test
    void adminCanAccessAdminEndpoints() throws Exception {
        User admin = new User();
        admin.setEmail("admin-admin@example.com");
        admin.setName("Admin");
        admin.setPasswordHash("not-used");
        admin.setRole(UserRole.admin);
        admin = userRepository.save(admin);

        String token = jwtUtil.generateToken(admin.getId(), admin.getEmail(), admin.getName(), "admin");

        mockMvc.perform(get("/api/admin/rcdo")
                        .header("Authorization", authHeader(token)))
                .andExpect(status().isOk());
    }

    @Test
    void expiredTokenReturns401() throws Exception {
        // Generate a token that is already expired
        String secret = "integration-test-secret-key-that-is-long-enough-for-hmac-sha256";
        var key = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
        String expiredToken = Jwts.builder()
                .subject(UUID.randomUUID().toString())
                .claim("email", "expired@example.com")
                .claim("name", "Expired")
                .claim("role", "member")
                .issuedAt(new Date(System.currentTimeMillis() - 200000))
                .expiration(new Date(System.currentTimeMillis() - 100000))
                .signWith(key)
                .compact();

        mockMvc.perform(get("/api/rcdo")
                        .header("Authorization", "Bearer " + expiredToken))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void tamperedTokenReturns401() throws Exception {
        // Generate a token with a different secret
        String wrongSecret = "different-secret-key-that-is-long-enough-for-hmac-sha256-xx";
        var wrongKey = Keys.hmacShaKeyFor(wrongSecret.getBytes(StandardCharsets.UTF_8));
        String tamperedToken = Jwts.builder()
                .subject(UUID.randomUUID().toString())
                .claim("email", "tampered@example.com")
                .claim("name", "Tampered")
                .claim("role", "admin")
                .issuedAt(new Date())
                .expiration(new Date(System.currentTimeMillis() + 86400000))
                .signWith(wrongKey)
                .compact();

        mockMvc.perform(get("/api/admin/rcdo")
                        .header("Authorization", "Bearer " + tamperedToken))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void memberCanOnlyModifyOwnPlan() throws Exception {
        // Register two members
        String token1 = registerAndGetToken("User 1", "user1@example.com", "pass123");
        String token2 = registerAndGetToken("User 2", "user2@example.com", "pass123");

        // User 1 creates a plan
        var planResult = mockMvc.perform(post("/api/plans/current")
                        .param("weekStart", weekStart)
                        .header("Authorization", authHeader(token1)))
                .andReturn();
        String planId = objectMapper.readTree(planResult.getResponse().getContentAsString()).get("id").asText();

        // User 2 tries to lock User 1's plan
        mockMvc.perform(post("/api/plans/" + planId + "/lock")
                        .header("Authorization", authHeader(token2)))
                .andExpect(status().isForbidden());
    }

    @Test
    void requestWithoutTokenReturns401() throws Exception {
        mockMvc.perform(get("/api/rcdo"))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(get("/api/plans")
                        .param("weekStart", weekStart))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(get("/api/manager/dashboard")
                        .param("weekStart", weekStart))
                .andExpect(status().isUnauthorized());
    }
}
