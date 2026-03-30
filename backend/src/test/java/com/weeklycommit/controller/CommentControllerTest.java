package com.weeklycommit.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.weeklycommit.dto.request.CreateCommentRequest;
import com.weeklycommit.entity.*;
import com.weeklycommit.entity.enums.*;
import com.weeklycommit.repository.*;
import com.weeklycommit.security.JwtUtil;
import com.weeklycommit.test.TestDataFactory;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import java.util.UUID;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class CommentControllerTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper objectMapper;
    @Autowired private JwtUtil jwtUtil;
    @Autowired private UserRepository userRepository;
    @Autowired private WeeklyPlanRepository weeklyPlanRepository;
    @Autowired private WeeklyCommitRepository weeklyCommitRepository;
    @Autowired private PlanCommentRepository planCommentRepository;
    @Autowired private PasswordEncoder passwordEncoder;

    private User testUser;
    private String token;
    private WeeklyPlan plan;

    @BeforeEach
    void setUp() {
        planCommentRepository.deleteAll();
        weeklyCommitRepository.deleteAll();
        weeklyPlanRepository.deleteAll();
        userRepository.findAll().forEach(u -> { u.setManagerId(null); userRepository.save(u); });
        userRepository.deleteAll();

        testUser = TestDataFactory.createMember("comment-ctrl@example.com");
        testUser.setPasswordHash(passwordEncoder.encode("pass"));
        testUser = userRepository.save(testUser);

        token = jwtUtil.generateToken(testUser.getId(), testUser.getEmail(), testUser.getName(), testUser.getRole().name());

        plan = TestDataFactory.createDraftPlan(testUser.getId());
        plan = weeklyPlanRepository.save(plan);
    }

    @Test
    void addComment_returns201() throws Exception {
        var request = new CreateCommentRequest(plan.getId(), "Great progress!");

        mockMvc.perform(post("/api/comments")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request))
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.content").value("Great progress!"));
    }

    @Test
    void addComment_rejectsUnauthorizedMember() throws Exception {
        User other = TestDataFactory.createMember("other-comment@example.com");
        other.setPasswordHash(passwordEncoder.encode("pass"));
        other = userRepository.save(other);
        String otherToken = jwtUtil.generateToken(other.getId(), other.getEmail(), other.getName(), other.getRole().name());

        var request = new CreateCommentRequest(plan.getId(), "Unauthorized");

        mockMvc.perform(post("/api/comments")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request))
                        .header("Authorization", "Bearer " + otherToken))
                .andExpect(status().isForbidden());
    }

    @Test
    void getPlanComments_returnsComments() throws Exception {
        PlanComment comment = TestDataFactory.createComment(plan.getId(), testUser.getId(), "Test comment");
        planCommentRepository.save(comment);

        mockMvc.perform(get("/api/comments")
                        .param("planId", plan.getId().toString())
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray())
                .andExpect(jsonPath("$[0].content").value("Test comment"));
    }

    @Test
    void deleteComment_returns204() throws Exception {
        PlanComment comment = TestDataFactory.createComment(plan.getId(), testUser.getId(), "To delete");
        comment = planCommentRepository.save(comment);

        mockMvc.perform(delete("/api/comments/" + comment.getId())
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isNoContent());
    }

    @Test
    void deleteComment_rejectsForeignUser() throws Exception {
        PlanComment comment = TestDataFactory.createComment(plan.getId(), testUser.getId(), "Mine");
        comment = planCommentRepository.save(comment);

        User other = TestDataFactory.createMember("other-del@example.com");
        other.setPasswordHash(passwordEncoder.encode("pass"));
        other = userRepository.save(other);
        String otherToken = jwtUtil.generateToken(other.getId(), other.getEmail(), other.getName(), other.getRole().name());

        mockMvc.perform(delete("/api/comments/" + comment.getId())
                        .header("Authorization", "Bearer " + otherToken))
                .andExpect(status().isForbidden());
    }

    @Test
    void commentEndpoints_reject401WithoutToken() throws Exception {
        mockMvc.perform(get("/api/comments")
                        .param("planId", plan.getId().toString()))
                .andExpect(status().isUnauthorized());
    }
}
