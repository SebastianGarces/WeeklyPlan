package com.weeklycommit.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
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
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDate;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class ManagerControllerTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper objectMapper;
    @Autowired private JwtUtil jwtUtil;
    @Autowired private UserRepository userRepository;
    @Autowired private WeeklyPlanRepository weeklyPlanRepository;
    @Autowired private WeeklyCommitRepository weeklyCommitRepository;
    @Autowired private RallyCryRepository rallyCryRepository;
    @Autowired private DefiningObjectiveRepository definingObjectiveRepository;
    @Autowired private OutcomeRepository outcomeRepository;
    @Autowired private PlanCommentRepository planCommentRepository;
    @Autowired private PasswordEncoder passwordEncoder;

    private User manager;
    private User member;
    private String managerToken;
    private String memberToken;
    private final LocalDate weekStart = LocalDate.of(2026, 3, 16);

    @BeforeEach
    void setUp() {
        planCommentRepository.deleteAll();
        weeklyCommitRepository.deleteAll();
        weeklyPlanRepository.deleteAll();
        outcomeRepository.deleteAll();
        definingObjectiveRepository.deleteAll();
        rallyCryRepository.deleteAll();
        userRepository.findAll().forEach(u -> { u.setManagerId(null); userRepository.save(u); });
        userRepository.deleteAll();

        manager = TestDataFactory.createManager("manager-test@example.com");
        manager.setPasswordHash(passwordEncoder.encode("pass"));
        manager = userRepository.save(manager);
        managerToken = jwtUtil.generateToken(manager.getId(), manager.getEmail(), manager.getName(), manager.getRole().name());

        member = TestDataFactory.createMember("member-test@example.com");
        member.setPasswordHash(passwordEncoder.encode("pass"));
        member.setManagerId(manager.getId());
        member = userRepository.save(member);
        memberToken = jwtUtil.generateToken(member.getId(), member.getEmail(), member.getName(), member.getRole().name());
    }

    @Test
    void getDashboard_returns200ForManager() throws Exception {
        mockMvc.perform(get("/api/manager/dashboard")
                        .param("weekStart", weekStart.toString())
                        .header("Authorization", "Bearer " + managerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.weekStartDate").value(weekStart.toString()))
                .andExpect(jsonPath("$.totalCommits").exists());
    }

    @Test
    void getDashboard_returns403ForMember() throws Exception {
        mockMvc.perform(get("/api/manager/dashboard")
                        .param("weekStart", weekStart.toString())
                        .header("Authorization", "Bearer " + memberToken))
                .andExpect(status().isForbidden());
    }

    @Test
    void getTeamMemberDetail_returns200ForManager() throws Exception {
        mockMvc.perform(get("/api/manager/team/" + member.getId())
                        .header("Authorization", "Bearer " + managerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.user.name").value(member.getName()));
    }

    @Test
    void getTeamMemberDetail_returns403ForMember() throws Exception {
        mockMvc.perform(get("/api/manager/team/" + member.getId())
                        .header("Authorization", "Bearer " + memberToken))
                .andExpect(status().isForbidden());
    }

    @Test
    void getDashboard_returns401WithoutToken() throws Exception {
        mockMvc.perform(get("/api/manager/dashboard")
                        .param("weekStart", weekStart.toString()))
                .andExpect(status().isUnauthorized());
    }
}
