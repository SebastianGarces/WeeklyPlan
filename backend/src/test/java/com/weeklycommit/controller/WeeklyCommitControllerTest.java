package com.weeklycommit.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.weeklycommit.dto.request.CreateCommitRequest;
import com.weeklycommit.dto.request.ReconcileCommitRequest;
import com.weeklycommit.dto.request.ReorderCommitsRequest;
import com.weeklycommit.dto.request.UpdateCommitRequest;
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

import java.util.List;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class WeeklyCommitControllerTest {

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

    private User testUser;
    private String token;
    private WeeklyPlan draftPlan;
    private Outcome testOutcome;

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

        testUser = TestDataFactory.createMember("commit-test@example.com");
        testUser.setPasswordHash(passwordEncoder.encode("password"));
        testUser = userRepository.save(testUser);

        token = jwtUtil.generateToken(testUser.getId(), testUser.getEmail(), testUser.getName(), testUser.getRole().name());

        draftPlan = TestDataFactory.createDraftPlan(testUser.getId());
        draftPlan = weeklyPlanRepository.save(draftPlan);

        RallyCry rc = TestDataFactory.createActiveRallyCry("Test RC");
        rc = rallyCryRepository.save(rc);
        DefiningObjective dobj = TestDataFactory.createDefiningObjective(rc.getId(), "Test DO", 1);
        dobj = definingObjectiveRepository.save(dobj);
        testOutcome = TestDataFactory.createOutcome(dobj.getId(), "Test Outcome", 1);
        testOutcome = outcomeRepository.save(testOutcome);
    }

    @Test
    void createCommit_returns204() throws Exception {
        var request = new CreateCommitRequest(draftPlan.getId(), "New Task", "desc", testOutcome.getId(), null, null);

        mockMvc.perform(post("/api/commits")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request))
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isNoContent());
    }

    @Test
    void createCommit_rejectsWithoutAuth() throws Exception {
        var request = new CreateCommitRequest(draftPlan.getId(), "New Task", null, testOutcome.getId(), null, null);

        mockMvc.perform(post("/api/commits")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void createCommit_rejectsMissingTitle() throws Exception {
        var request = new CreateCommitRequest(draftPlan.getId(), "", null, testOutcome.getId(), null, null);

        mockMvc.perform(post("/api/commits")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request))
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isBadRequest());
    }

    @Test
    void updateCommit_returns204() throws Exception {
        WeeklyCommit commit = TestDataFactory.createCommit(draftPlan.getId(), "Old", 1, testOutcome.getId());
        commit = weeklyCommitRepository.save(commit);

        var request = new UpdateCommitRequest("New Title", null, null, null, null, null);

        mockMvc.perform(patch("/api/commits/" + commit.getId())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request))
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isNoContent());
    }

    @Test
    void deleteCommit_returns204() throws Exception {
        WeeklyCommit commit = TestDataFactory.createCommit(draftPlan.getId(), "Delete me", 1, testOutcome.getId());
        commit = weeklyCommitRepository.save(commit);

        mockMvc.perform(delete("/api/commits/" + commit.getId())
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isNoContent());
    }

    @Test
    void deleteCommit_rejectsForeignUser() throws Exception {
        User other = TestDataFactory.createMember("other-commit@example.com");
        other.setPasswordHash(passwordEncoder.encode("pass"));
        other = userRepository.save(other);
        String otherToken = jwtUtil.generateToken(other.getId(), other.getEmail(), other.getName(), other.getRole().name());

        WeeklyCommit commit = TestDataFactory.createCommit(draftPlan.getId(), "Not yours", 1, testOutcome.getId());
        commit = weeklyCommitRepository.save(commit);

        mockMvc.perform(delete("/api/commits/" + commit.getId())
                        .header("Authorization", "Bearer " + otherToken))
                .andExpect(status().isForbidden());
    }

    @Test
    void reorderCommits_returns204() throws Exception {
        WeeklyCommit c1 = weeklyCommitRepository.save(TestDataFactory.createCommit(draftPlan.getId(), "A", 1, testOutcome.getId()));
        WeeklyCommit c2 = weeklyCommitRepository.save(TestDataFactory.createCommit(draftPlan.getId(), "B", 2, testOutcome.getId()));

        var request = new ReorderCommitsRequest(draftPlan.getId(), List.of(c2.getId(), c1.getId()));

        mockMvc.perform(put("/api/commits/reorder")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request))
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isNoContent());
    }

    @Test
    void reconcileCommit_returns204() throws Exception {
        draftPlan.setStatus(WeekStatus.reconciling);
        weeklyPlanRepository.save(draftPlan);

        WeeklyCommit commit = weeklyCommitRepository.save(TestDataFactory.createCommit(draftPlan.getId(), "Task", 1, testOutcome.getId()));

        var request = new ReconcileCommitRequest("done", "All good", null);

        mockMvc.perform(patch("/api/commits/" + commit.getId() + "/reconcile")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request))
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isNoContent());
    }

    @Test
    void reconcileCommit_rejectsDraftPlan() throws Exception {
        WeeklyCommit commit = weeklyCommitRepository.save(TestDataFactory.createCommit(draftPlan.getId(), "Task", 1, testOutcome.getId()));

        var request = new ReconcileCommitRequest("done", null, null);

        mockMvc.perform(patch("/api/commits/" + commit.getId() + "/reconcile")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request))
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isBadRequest());
    }

    @Test
    void createCommit_rejectsMissingPlanId() throws Exception {
        String json = "{\"title\":\"Task\"}";

        mockMvc.perform(post("/api/commits")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isBadRequest());
    }
}
