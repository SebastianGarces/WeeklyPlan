package com.weeklycommit.controller;

import com.weeklycommit.entity.*;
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

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class RcdoControllerTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private JwtUtil jwtUtil;
    @Autowired private UserRepository userRepository;
    @Autowired private RallyCryRepository rallyCryRepository;
    @Autowired private DefiningObjectiveRepository definingObjectiveRepository;
    @Autowired private OutcomeRepository outcomeRepository;
    @Autowired private WeeklyCommitRepository weeklyCommitRepository;
    @Autowired private WeeklyPlanRepository weeklyPlanRepository;
    @Autowired private PlanCommentRepository planCommentRepository;
    @Autowired private PasswordEncoder passwordEncoder;

    private String token;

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

        var user = TestDataFactory.createMember("rcdo-test@example.com");
        user.setPasswordHash(passwordEncoder.encode("pass"));
        user = userRepository.save(user);
        token = jwtUtil.generateToken(user.getId(), user.getEmail(), user.getName(), user.getRole().name());
    }

    @Test
    void getHierarchy_returnsActiveRcdos() throws Exception {
        RallyCry rc = rallyCryRepository.save(TestDataFactory.createActiveRallyCry("Test RC"));
        DefiningObjective dobj = definingObjectiveRepository.save(
                TestDataFactory.createDefiningObjective(rc.getId(), "Test DO", 1));
        outcomeRepository.save(TestDataFactory.createOutcome(dobj.getId(), "Test Outcome", 1));

        mockMvc.perform(get("/api/rcdo")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray())
                .andExpect(jsonPath("$[0].name").value("Test RC"))
                .andExpect(jsonPath("$[0].definingObjectives[0].name").value("Test DO"));
    }

    @Test
    void search_returnsMatchingResults() throws Exception {
        rallyCryRepository.save(TestDataFactory.createActiveRallyCry("Revenue Growth"));

        mockMvc.perform(get("/api/rcdo/search")
                        .param("q", "revenue")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray())
                .andExpect(jsonPath("$[0].name").value("Revenue Growth"));
    }

    @Test
    void getHierarchy_returns401WithoutToken() throws Exception {
        mockMvc.perform(get("/api/rcdo"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void search_returns401WithoutToken() throws Exception {
        mockMvc.perform(get("/api/rcdo/search")
                        .param("q", "test"))
                .andExpect(status().isUnauthorized());
    }
}
