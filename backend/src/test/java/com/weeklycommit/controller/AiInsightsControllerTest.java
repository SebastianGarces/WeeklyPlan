package com.weeklycommit.controller;

import com.weeklycommit.dto.response.ManagerInsightsResponse;
import com.weeklycommit.entity.User;
import com.weeklycommit.entity.enums.UserRole;
import com.weeklycommit.repository.UserRepository;
import com.weeklycommit.security.JwtUtil;
import com.weeklycommit.service.AiInsightsService;
import com.weeklycommit.service.AiSuggestionService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AiInsightsControllerTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private UserRepository userRepository;
    @Autowired private PasswordEncoder passwordEncoder;
    @Autowired private JwtUtil jwtUtil;

    @MockitoBean private AiInsightsService aiInsightsService;
    @MockitoBean private AiSuggestionService aiSuggestionService;

    private User manager;
    private User member;
    private String managerToken;
    private String memberToken;
    private final LocalDate weekStart = LocalDate.of(2026, 3, 16);

    @BeforeEach
    void setUp() {
        userRepository.findAll().forEach(u -> { u.setManagerId(null); userRepository.save(u); });
        userRepository.deleteAll();

        manager = new User();
        manager.setEmail("mgr-ctrl-" + UUID.randomUUID() + "@example.com");
        manager.setName("Test Manager");
        manager.setPasswordHash(passwordEncoder.encode("password"));
        manager.setRole(UserRole.manager);
        manager = userRepository.save(manager);
        managerToken = jwtUtil.generateToken(manager.getId(), manager.getEmail(), manager.getName(), "manager");

        member = new User();
        member.setEmail("mbr-ctrl-" + UUID.randomUUID() + "@example.com");
        member.setName("Test Member");
        member.setPasswordHash(passwordEncoder.encode("password"));
        member.setRole(UserRole.member);
        member.setManagerId(manager.getId());
        member = userRepository.save(member);
        memberToken = jwtUtil.generateToken(member.getId(), member.getEmail(), member.getName(), "member");
    }

    @Test
    void getManagerInsights_returns200ForManager() throws Exception {
        var insight = new ManagerInsightsResponse.Insight(
                "team_trend", "info", "Team is productive", "All commits on track");
        var response = new ManagerInsightsResponse(List.of(insight), "2026-03-16T10:00:00Z");

        when(aiInsightsService.getManagerInsights(eq(manager.getId()), any(LocalDate.class)))
                .thenReturn(response);

        mockMvc.perform(get("/api/ai/manager-insights")
                        .param("weekStart", weekStart.toString())
                        .header("Authorization", "Bearer " + managerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.insights").isArray())
                .andExpect(jsonPath("$.insights[0].category").value("team_trend"))
                .andExpect(jsonPath("$.insights[0].message").value("Team is productive"))
                .andExpect(jsonPath("$.generatedAt").value("2026-03-16T10:00:00Z"));
    }

    @Test
    void getManagerInsights_returns403ForMember() throws Exception {
        mockMvc.perform(get("/api/ai/manager-insights")
                        .param("weekStart", weekStart.toString())
                        .header("Authorization", "Bearer " + memberToken))
                .andExpect(status().isForbidden());
    }

    @Test
    void getMemberInsights_returns200ForManager() throws Exception {
        var insight = new ManagerInsightsResponse.Insight(
                "member_alert", "info", "Member is focused", "100% alignment");
        var response = new ManagerInsightsResponse(List.of(insight), "2026-03-16T10:00:00Z");

        when(aiInsightsService.getMemberInsights(eq(manager.getId()), eq(member.getId()), any(LocalDate.class)))
                .thenReturn(response);

        mockMvc.perform(get("/api/ai/member-insights")
                        .param("userId", member.getId().toString())
                        .param("weekStart", weekStart.toString())
                        .header("Authorization", "Bearer " + managerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.insights").isArray())
                .andExpect(jsonPath("$.insights[0].category").value("member_alert"))
                .andExpect(jsonPath("$.insights[0].message").value("Member is focused"));
    }

    @Test
    void getMemberInsights_returns403ForMember() throws Exception {
        mockMvc.perform(get("/api/ai/member-insights")
                        .param("userId", member.getId().toString())
                        .param("weekStart", weekStart.toString())
                        .header("Authorization", "Bearer " + memberToken))
                .andExpect(status().isForbidden());
    }

    @Test
    void getManagerInsights_returns401WithoutToken() throws Exception {
        mockMvc.perform(get("/api/ai/manager-insights")
                        .param("weekStart", weekStart.toString()))
                .andExpect(status().isUnauthorized());
    }
}
