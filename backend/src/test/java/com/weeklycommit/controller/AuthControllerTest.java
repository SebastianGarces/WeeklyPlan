package com.weeklycommit.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.weeklycommit.dto.request.LoginRequest;
import com.weeklycommit.dto.request.RegisterRequest;
import com.weeklycommit.entity.User;
import com.weeklycommit.entity.enums.UserRole;
import com.weeklycommit.repository.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AuthControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PlanCommentRepository planCommentRepository;

    @Autowired
    private WeeklyCommitRepository weeklyCommitRepository;

    @Autowired
    private WeeklyPlanRepository weeklyPlanRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @BeforeEach
    void setUp() {
        planCommentRepository.deleteAll();
        weeklyCommitRepository.deleteAll();
        weeklyPlanRepository.deleteAll();
        userRepository.findAll().forEach(u -> { u.setManagerId(null); userRepository.save(u); });
        userRepository.deleteAll();
    }

    @Test
    void registerReturns201() throws Exception {
        var request = new RegisterRequest("Test User", "test@example.com", "password123");

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.user.email").value("test@example.com"))
                .andExpect(jsonPath("$.user.name").value("Test User"))
                .andExpect(jsonPath("$.user.role").value("member"));
    }

    @Test
    void registerReturns409ForDuplicateEmail() throws Exception {
        User existing = new User();
        existing.setEmail("test@example.com");
        existing.setName("Existing");
        existing.setPasswordHash(passwordEncoder.encode("pass"));
        existing.setRole(UserRole.member);
        userRepository.save(existing);

        var request = new RegisterRequest("Another", "test@example.com", "password123");

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.error").exists());
    }

    @Test
    void loginReturnsToken() throws Exception {
        User user = new User();
        user.setEmail("login@example.com");
        user.setName("Login User");
        user.setPasswordHash(passwordEncoder.encode("password123"));
        user.setRole(UserRole.member);
        userRepository.save(user);

        var request = new LoginRequest("login@example.com", "password123");

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andExpect(jsonPath("$.user.email").value("login@example.com"))
                .andExpect(jsonPath("$.user.role").value("member"));
    }

    @Test
    void loginReturns401ForWrongPassword() throws Exception {
        User user = new User();
        user.setEmail("wrong@example.com");
        user.setName("Wrong Pass");
        user.setPasswordHash(passwordEncoder.encode("correct"));
        user.setRole(UserRole.member);
        userRepository.save(user);

        var request = new LoginRequest("wrong@example.com", "incorrect");

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void protectedEndpointRejects401WithoutToken() throws Exception {
        mockMvc.perform(post("/api/plans/current?weekStart=2026-03-16"))
                .andExpect(status().isUnauthorized());
    }
}
