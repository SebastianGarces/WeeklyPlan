package com.weeklycommit.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.weeklycommit.dto.request.SuggestCommitsRequest;
import com.weeklycommit.dto.response.CommitSuggestion;
import com.weeklycommit.dto.response.SuggestCommitsResponse;
import com.weeklycommit.entity.User;
import com.weeklycommit.entity.enums.UserRole;
import com.weeklycommit.repository.UserRepository;
import com.weeklycommit.security.JwtUtil;
import com.weeklycommit.service.AiSuggestionService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;
import java.util.UUID;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AiControllerTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper objectMapper;
    @Autowired private UserRepository userRepository;
    @Autowired private PasswordEncoder passwordEncoder;
    @Autowired private JwtUtil jwtUtil;

    @MockitoBean private AiSuggestionService aiSuggestionService;

    private String token;
    private User testUser;

    @BeforeEach
    void setUp() {
        userRepository.deleteAll();

        testUser = new User();
        testUser.setEmail("ai-ctrl-" + UUID.randomUUID() + "@example.com");
        testUser.setName("AI Test User");
        testUser.setPasswordHash(passwordEncoder.encode("password"));
        testUser.setRole(UserRole.member);
        testUser = userRepository.save(testUser);

        token = jwtUtil.generateToken(testUser.getId(), testUser.getEmail(), testUser.getName(), "member");
    }

    @Test
    void suggestCommits_returns401WithoutToken() throws Exception {
        var request = new SuggestCommitsRequest(UUID.randomUUID(), null);

        mockMvc.perform(post("/api/ai/suggest-commits")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void suggestCommits_returns200WithValidToken() throws Exception {
        UUID planId = UUID.randomUUID();
        var request = new SuggestCommitsRequest(planId, "some context");

        var suggestion = new CommitSuggestion(
                "Test suggestion",
                "Description",
                UUID.randomUUID().toString(),
                "Test Outcome",
                "strategic",
                "M",
                "Good rationale"
        );
        var expectedResponse = new SuggestCommitsResponse(List.of(suggestion), "Test summary");

        when(aiSuggestionService.suggestCommits(any(SuggestCommitsRequest.class), eq(testUser.getId())))
                .thenReturn(expectedResponse);

        mockMvc.perform(post("/api/ai/suggest-commits")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.suggestions").isArray())
                .andExpect(jsonPath("$.suggestions[0].title").value("Test suggestion"))
                .andExpect(jsonPath("$.suggestions[0].chessCategory").value("strategic"))
                .andExpect(jsonPath("$.summary").value("Test summary"));
    }

    @Test
    void suggestCommits_returns400ForMissingWeeklyPlanId() throws Exception {
        // Send request body without weeklyPlanId
        String body = "{\"context\": \"some context\"}";

        mockMvc.perform(post("/api/ai/suggest-commits")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isBadRequest());
    }
}
