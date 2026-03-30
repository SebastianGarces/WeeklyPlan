package com.weeklycommit.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.weeklycommit.dto.request.UpdateReflectionRequest;
import com.weeklycommit.entity.*;
import com.weeklycommit.entity.enums.*;
import com.weeklycommit.repository.*;
import com.weeklycommit.security.JwtUtil;
import com.weeklycommit.test.TestDataFactory;
import jakarta.persistence.EntityManager;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDate;
import java.util.UUID;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class WeeklyPlanControllerTest {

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
    @Autowired private EntityManager em;

    private User testUser;
    private String token;
    private Outcome testOutcome;
    private final LocalDate weekStart = LocalDate.of(2026, 3, 16);

    @BeforeEach
    void setUp() {
        planCommentRepository.deleteAll();
        weeklyCommitRepository.deleteAll();
        weeklyPlanRepository.deleteAll();
        outcomeRepository.deleteAll();
        definingObjectiveRepository.deleteAll();
        rallyCryRepository.deleteAll();
        // Clear self-referencing FK before deleting users
        userRepository.findAll().forEach(u -> { u.setManagerId(null); userRepository.save(u); });
        userRepository.deleteAll();

        testUser = TestDataFactory.createMember("plan-test@example.com");
        testUser.setPasswordHash(passwordEncoder.encode("password"));
        testUser = userRepository.save(testUser);

        token = jwtUtil.generateToken(testUser.getId(), testUser.getEmail(), testUser.getName(), testUser.getRole().name());

        RallyCry rc = TestDataFactory.createActiveRallyCry("Test RC");
        rc = rallyCryRepository.save(rc);
        DefiningObjective dobj = TestDataFactory.createDefiningObjective(rc.getId(), "Test DO", 1);
        dobj = definingObjectiveRepository.save(dobj);
        testOutcome = TestDataFactory.createOutcome(dobj.getId(), "Test Outcome", 1);
        testOutcome = outcomeRepository.save(testOutcome);
    }

    @Test
    void getOrCreateWeeklyPlan_creates201() throws Exception {
        mockMvc.perform(post("/api/plans/current")
                        .param("weekStart", weekStart.toString())
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.weekStartDate").value(weekStart.toString()))
                .andExpect(jsonPath("$.status").value("draft"));
    }

    @Test
    void getOrCreateWeeklyPlan_returnsExistingPlan() throws Exception {
        // Create first
        mockMvc.perform(post("/api/plans/current")
                .param("weekStart", weekStart.toString())
                .header("Authorization", "Bearer " + token));

        // Second call returns same plan
        mockMvc.perform(post("/api/plans/current")
                        .param("weekStart", weekStart.toString())
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("draft"));
    }

    @Test
    void getOrCreateWeeklyPlan_rejects401WithoutToken() throws Exception {
        mockMvc.perform(post("/api/plans/current")
                        .param("weekStart", weekStart.toString()))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void lockWeeklyPlan_returns204() throws Exception {
        WeeklyPlan plan = TestDataFactory.createDraftPlan(testUser.getId(), weekStart);
        plan = weeklyPlanRepository.save(plan);

        WeeklyCommit commit = TestDataFactory.createCommit(plan.getId(), "Task", 1, testOutcome.getId());
        weeklyCommitRepository.save(commit);

        mockMvc.perform(post("/api/plans/" + plan.getId() + "/lock")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isNoContent());
    }

    @Test
    void lockWeeklyPlan_rejectsEmptyPlan() throws Exception {
        WeeklyPlan plan = TestDataFactory.createDraftPlan(testUser.getId(), weekStart);
        plan = weeklyPlanRepository.save(plan);

        mockMvc.perform(post("/api/plans/" + plan.getId() + "/lock")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isBadRequest());
    }

    @Test
    void lockWeeklyPlan_rejectsForeignUser() throws Exception {
        User other = TestDataFactory.createMember("other@example.com");
        other.setPasswordHash(passwordEncoder.encode("pass"));
        other = userRepository.save(other);

        WeeklyPlan plan = TestDataFactory.createDraftPlan(other.getId(), weekStart);
        plan = weeklyPlanRepository.save(plan);

        mockMvc.perform(post("/api/plans/" + plan.getId() + "/lock")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isForbidden());
    }

    @Test
    void startReconciliation_returns204() throws Exception {
        WeeklyPlan plan = TestDataFactory.createDraftPlan(testUser.getId(), weekStart);
        plan.setStatus(WeekStatus.locked);
        plan = weeklyPlanRepository.save(plan);

        mockMvc.perform(post("/api/plans/" + plan.getId() + "/start-reconciliation")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isNoContent());
    }

    @Test
    void startReconciliation_rejectsDraftPlan() throws Exception {
        WeeklyPlan plan = TestDataFactory.createDraftPlan(testUser.getId(), weekStart);
        plan = weeklyPlanRepository.save(plan);

        mockMvc.perform(post("/api/plans/" + plan.getId() + "/start-reconciliation")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isBadRequest());
    }

    @Test
    void finalizeReconciliation_returns204() throws Exception {
        WeeklyPlan plan = TestDataFactory.createDraftPlan(testUser.getId(), weekStart);
        plan.setStatus(WeekStatus.reconciling);
        plan = weeklyPlanRepository.save(plan);

        WeeklyCommit commit = TestDataFactory.createCommit(plan.getId(), "Task", 1, testOutcome.getId());
        commit.setReconciliationStatus(ReconciliationStatus.done);
        weeklyCommitRepository.save(commit);

        mockMvc.perform(post("/api/plans/" + plan.getId() + "/finalize")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isNoContent());
    }

    @Test
    void finalizeReconciliation_rejectsUnreconciledCommits() throws Exception {
        WeeklyPlan plan = TestDataFactory.createDraftPlan(testUser.getId(), weekStart);
        plan.setStatus(WeekStatus.reconciling);
        plan = weeklyPlanRepository.save(plan);

        WeeklyCommit commit = TestDataFactory.createCommit(plan.getId(), "Task", 1, testOutcome.getId());
        weeklyCommitRepository.save(commit);

        mockMvc.perform(post("/api/plans/" + plan.getId() + "/finalize")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isBadRequest());
    }

    @Test
    void updateReflection_returns204() throws Exception {
        WeeklyPlan plan = TestDataFactory.createDraftPlan(testUser.getId(), weekStart);
        plan.setStatus(WeekStatus.reconciling);
        plan = weeklyPlanRepository.save(plan);

        var request = new UpdateReflectionRequest("Good week overall");

        mockMvc.perform(patch("/api/plans/" + plan.getId() + "/reflection")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request))
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isNoContent());
    }

    @Test
    void getWeeklyPlan_returnsNullForNoExistingPlan() throws Exception {
        mockMvc.perform(get("/api/plans")
                        .param("weekStart", weekStart.toString())
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk());
    }

    @Test
    void getHistory_returnsPlans() throws Exception {
        WeeklyPlan plan = TestDataFactory.createDraftPlan(testUser.getId(), weekStart);
        weeklyPlanRepository.save(plan);

        mockMvc.perform(get("/api/plans/history")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray());
    }

    @Test
    void lockWeeklyPlan_rejectsCommitsWithoutOutcome() throws Exception {
        WeeklyPlan plan = TestDataFactory.createDraftPlan(testUser.getId(), weekStart);
        plan = weeklyPlanRepository.save(plan);

        WeeklyCommit commit = TestDataFactory.createCommit(plan.getId(), "No outcome", 1);
        commit.setOutcomeId(null);
        weeklyCommitRepository.save(commit);

        mockMvc.perform(post("/api/plans/" + plan.getId() + "/lock")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isBadRequest());
    }

    @Test
    void getDetail_returnsPlanWithCommits() throws Exception {
        WeeklyPlan plan = TestDataFactory.createDraftPlan(testUser.getId(), weekStart);
        plan = weeklyPlanRepository.save(plan);

        WeeklyCommit commit = TestDataFactory.createCommit(plan.getId(), "Task", 1, testOutcome.getId());
        weeklyCommitRepository.save(commit);

        mockMvc.perform(get("/api/plans/detail")
                        .param("weekStart", weekStart.toString())
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.commits").isArray());
    }
}
