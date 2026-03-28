package com.weeklycommit.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.weeklycommit.dto.request.*;
import com.weeklycommit.entity.*;
import com.weeklycommit.entity.enums.UserRole;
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
import java.util.UUID;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AdminControllerTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper objectMapper;
    @Autowired private JwtUtil jwtUtil;
    @Autowired private UserRepository userRepository;
    @Autowired private RallyCryRepository rallyCryRepository;
    @Autowired private DefiningObjectiveRepository definingObjectiveRepository;
    @Autowired private OutcomeRepository outcomeRepository;
    @Autowired private WeeklyCommitRepository weeklyCommitRepository;
    @Autowired private WeeklyPlanRepository weeklyPlanRepository;
    @Autowired private PlanCommentRepository planCommentRepository;
    @Autowired private PasswordEncoder passwordEncoder;

    private String adminToken;
    private String memberToken;
    private String managerToken;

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

        User admin = TestDataFactory.createAdmin("admin-ctrl@example.com");
        admin.setPasswordHash(passwordEncoder.encode("pass"));
        admin = userRepository.save(admin);
        adminToken = jwtUtil.generateToken(admin.getId(), admin.getEmail(), admin.getName(), admin.getRole().name());

        User member = TestDataFactory.createMember("member-ctrl@example.com");
        member.setPasswordHash(passwordEncoder.encode("pass"));
        member = userRepository.save(member);
        memberToken = jwtUtil.generateToken(member.getId(), member.getEmail(), member.getName(), member.getRole().name());

        User manager = TestDataFactory.createManager("manager-ctrl@example.com");
        manager.setPasswordHash(passwordEncoder.encode("pass"));
        manager = userRepository.save(manager);
        managerToken = jwtUtil.generateToken(manager.getId(), manager.getEmail(), manager.getName(), manager.getRole().name());
    }

    @Test
    void createRallyCry_returns201ForAdmin() throws Exception {
        var request = new CreateRallyCryRequest("New RC", "description");

        mockMvc.perform(post("/api/admin/rally-cries")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request))
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.name").value("New RC"));
    }

    @Test
    void createRallyCry_returns403ForMember() throws Exception {
        var request = new CreateRallyCryRequest("New RC", null);

        mockMvc.perform(post("/api/admin/rally-cries")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request))
                        .header("Authorization", "Bearer " + memberToken))
                .andExpect(status().isForbidden());
    }

    @Test
    void createRallyCry_returns201ForManager() throws Exception {
        var request = new CreateRallyCryRequest("Manager RC", "created by manager");

        mockMvc.perform(post("/api/admin/rally-cries")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request))
                        .header("Authorization", "Bearer " + managerToken))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.name").value("Manager RC"));
    }

    @Test
    void getAdminRcdo_returns200ForManager() throws Exception {
        rallyCryRepository.save(TestDataFactory.createActiveRallyCry("Test RC for Manager"));

        mockMvc.perform(get("/api/admin/rcdo")
                        .header("Authorization", "Bearer " + managerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray());
    }

    @Test
    void deleteRallyCry_returns204ForManager() throws Exception {
        RallyCry rc = rallyCryRepository.save(TestDataFactory.createActiveRallyCry("Manager Delete"));

        mockMvc.perform(delete("/api/admin/rally-cries/" + rc.getId())
                        .header("Authorization", "Bearer " + managerToken))
                .andExpect(status().isNoContent());
    }

    @Test
    void createDefiningObjective_returns201ForManager() throws Exception {
        RallyCry rc = rallyCryRepository.save(TestDataFactory.createActiveRallyCry("RC"));

        var request = new CreateDefiningObjectiveRequest(rc.getId(), "Manager DO", "desc");

        mockMvc.perform(post("/api/admin/defining-objectives")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request))
                        .header("Authorization", "Bearer " + managerToken))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.name").value("Manager DO"));
    }

    @Test
    void createOutcome_returns201ForManager() throws Exception {
        RallyCry rc = rallyCryRepository.save(TestDataFactory.createActiveRallyCry("RC"));
        DefiningObjective dobj = definingObjectiveRepository.save(
                TestDataFactory.createDefiningObjective(rc.getId(), "DO", 1));

        var request = new CreateOutcomeRequest(dobj.getId(), "Manager Outcome", "desc");

        mockMvc.perform(post("/api/admin/outcomes")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request))
                        .header("Authorization", "Bearer " + managerToken))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.name").value("Manager Outcome"));
    }

    @Test
    void updateRallyCry_returns200ForAdmin() throws Exception {
        RallyCry rc = rallyCryRepository.save(TestDataFactory.createActiveRallyCry("Original"));

        var request = new UpdateRallyCryRequest("Updated", null, null, null);

        mockMvc.perform(patch("/api/admin/rally-cries/" + rc.getId())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request))
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Updated"));
    }

    @Test
    void deleteRallyCry_returns204ForAdmin() throws Exception {
        RallyCry rc = rallyCryRepository.save(TestDataFactory.createActiveRallyCry("To Delete"));

        mockMvc.perform(delete("/api/admin/rally-cries/" + rc.getId())
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isNoContent());
    }

    @Test
    void deleteRallyCry_returns404ForNonexistent() throws Exception {
        mockMvc.perform(delete("/api/admin/rally-cries/" + UUID.randomUUID())
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isNotFound());
    }

    @Test
    void reorderRallyCries_returns200ForAdmin() throws Exception {
        RallyCry rc1 = rallyCryRepository.save(TestDataFactory.createRallyCry("A", true, 1));
        RallyCry rc2 = rallyCryRepository.save(TestDataFactory.createRallyCry("B", true, 2));

        var request = new ReorderRequest(List.of(rc2.getId(), rc1.getId()));

        mockMvc.perform(put("/api/admin/rally-cries/reorder")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request))
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk());
    }

    @Test
    void createDefiningObjective_returns201ForAdmin() throws Exception {
        RallyCry rc = rallyCryRepository.save(TestDataFactory.createActiveRallyCry("RC"));

        var request = new CreateDefiningObjectiveRequest(rc.getId(), "New DO", "desc");

        mockMvc.perform(post("/api/admin/defining-objectives")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request))
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.name").value("New DO"));
    }

    @Test
    void createOutcome_returns201ForAdmin() throws Exception {
        RallyCry rc = rallyCryRepository.save(TestDataFactory.createActiveRallyCry("RC"));
        DefiningObjective dobj = definingObjectiveRepository.save(
                TestDataFactory.createDefiningObjective(rc.getId(), "DO", 1));

        var request = new CreateOutcomeRequest(dobj.getId(), "New Outcome", "desc");

        mockMvc.perform(post("/api/admin/outcomes")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request))
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.name").value("New Outcome"));
    }

    @Test
    void getAdminRcdo_returnsHierarchy() throws Exception {
        rallyCryRepository.save(TestDataFactory.createActiveRallyCry("Test RC"));

        mockMvc.perform(get("/api/admin/rcdo")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray())
                .andExpect(jsonPath("$[0].name").value("Test RC"));
    }

    @Test
    void getRallyCryImpact_returnsCount() throws Exception {
        RallyCry rc = rallyCryRepository.save(TestDataFactory.createActiveRallyCry("RC"));

        mockMvc.perform(get("/api/admin/rally-cries/" + rc.getId() + "/impact")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.commitCount").value(0));
    }

    @Test
    void adminEndpoints_return401WithoutToken() throws Exception {
        mockMvc.perform(get("/api/admin/rcdo"))
                .andExpect(status().isUnauthorized());
    }
}
