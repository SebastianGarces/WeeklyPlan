package com.weeklycommit.test;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.weeklycommit.dto.request.*;
import com.weeklycommit.entity.*;
import com.weeklycommit.repository.*;
import com.weeklycommit.security.JwtUtil;
import org.junit.jupiter.api.BeforeEach;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.testcontainers.containers.PostgreSQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

import java.util.UUID;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@AutoConfigureMockMvc
@ActiveProfiles("integration")
@Testcontainers
public abstract class IntegrationTestBase {

    @Container
    static PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>("postgres:16-alpine")
            .withDatabaseName("weekly_commit_test")
            .withUsername("test")
            .withPassword("test");

    @DynamicPropertySource
    static void configureProperties(DynamicPropertyRegistry registry) {
        registry.add("spring.datasource.url", postgres::getJdbcUrl);
        registry.add("spring.datasource.username", postgres::getUsername);
        registry.add("spring.datasource.password", postgres::getPassword);
    }

    @Autowired protected MockMvc mockMvc;
    @Autowired protected ObjectMapper objectMapper;
    @Autowired protected JwtUtil jwtUtil;
    @Autowired protected UserRepository userRepository;
    @Autowired protected WeeklyPlanRepository weeklyPlanRepository;
    @Autowired protected WeeklyCommitRepository weeklyCommitRepository;
    @Autowired protected PlanCommentRepository planCommentRepository;
    @Autowired protected OutcomeRepository outcomeRepository;
    @Autowired protected DefiningObjectiveRepository definingObjectiveRepository;
    @Autowired protected RallyCryRepository rallyCryRepository;

    @BeforeEach
    void truncateTables() {
        // Truncate in FK order
        planCommentRepository.deleteAll();
        weeklyCommitRepository.deleteAll();
        weeklyPlanRepository.deleteAll();
        outcomeRepository.deleteAll();
        definingObjectiveRepository.deleteAll();
        rallyCryRepository.deleteAll();
        userRepository.deleteAll();
    }

    protected String registerAndGetToken(String name, String email, String password) throws Exception {
        var request = new RegisterRequest(name, email, password);
        MvcResult result = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andReturn();

        JsonNode json = objectMapper.readTree(result.getResponse().getContentAsString());
        return json.get("token").asText();
    }

    protected String loginAndGetToken(String email, String password) throws Exception {
        var request = new LoginRequest(email, password);
        MvcResult result = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andReturn();

        JsonNode json = objectMapper.readTree(result.getResponse().getContentAsString());
        return json.get("token").asText();
    }

    protected String authHeader(String token) {
        return "Bearer " + token;
    }

    protected RcdoHierarchyIds createRcdoHierarchy() {
        RallyCry rc = new RallyCry();
        rc.setName("Test Rally Cry");
        rc.setDescription("Integration test rally cry");
        rc.setActive(true);
        rc.setSortOrder(1);
        rc = rallyCryRepository.save(rc);

        DefiningObjective dobj = new DefiningObjective();
        dobj.setRallyCryId(rc.getId());
        dobj.setName("Test Defining Objective");
        dobj.setDescription("Integration test DO");
        dobj.setSortOrder(1);
        dobj = definingObjectiveRepository.save(dobj);

        Outcome outcome = new Outcome();
        outcome.setDefiningObjectiveId(dobj.getId());
        outcome.setName("Test Outcome");
        outcome.setDescription("Integration test outcome");
        outcome.setSortOrder(1);
        outcome = outcomeRepository.save(outcome);

        return new RcdoHierarchyIds(rc.getId(), dobj.getId(), outcome.getId());
    }

    public record RcdoHierarchyIds(UUID rallyCryId, UUID definingObjectiveId, UUID outcomeId) {}
}
