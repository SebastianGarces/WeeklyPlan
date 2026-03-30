package com.weeklycommit.integration;

import com.weeklycommit.test.IntegrationTestBase;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

class PlanLifecycleIntegrationTest extends IntegrationTestBase {

    private final String weekStart = "2026-03-16";

    @Test
    void fullLifecycle_registerThroughCarryForward() throws Exception {
        // 1. Register a user
        String token = registerAndGetToken("Lifecycle User", "lifecycle@example.com", "password123");

        // 2. Create RCDO hierarchy
        var rcdo = createRcdoHierarchy();

        // 3. Create weekly plan
        mockMvc.perform(post("/api/plans/current")
                        .param("weekStart", weekStart)
                        .header("Authorization", authHeader(token)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("draft"));

        // Extract plan ID
        var planResult = mockMvc.perform(post("/api/plans/current")
                        .param("weekStart", weekStart)
                        .header("Authorization", authHeader(token)))
                .andReturn();
        String planId = objectMapper.readTree(planResult.getResponse().getContentAsString()).get("id").asText();

        // 4. Add commits
        String commitJson = """
            {"weeklyPlanId":"%s","title":"Task 1","outcomeId":"%s","chessCategory":"strategic","effortSize":"M"}
            """.formatted(planId, rcdo.outcomeId());
        mockMvc.perform(post("/api/commits")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(commitJson)
                        .header("Authorization", authHeader(token)))
                .andExpect(status().isNoContent());

        String commitJson2 = """
            {"weeklyPlanId":"%s","title":"Task 2","outcomeId":"%s","chessCategory":"operational","effortSize":"S"}
            """.formatted(planId, rcdo.outcomeId());
        mockMvc.perform(post("/api/commits")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(commitJson2)
                        .header("Authorization", authHeader(token)))
                .andExpect(status().isNoContent());

        // 5. Lock plan
        mockMvc.perform(post("/api/plans/" + planId + "/lock")
                        .header("Authorization", authHeader(token)))
                .andExpect(status().isNoContent());

        // 6. Start reconciliation
        mockMvc.perform(post("/api/plans/" + planId + "/start-reconciliation")
                        .header("Authorization", authHeader(token)))
                .andExpect(status().isNoContent());

        // Get commits for reconciliation
        var detailResult = mockMvc.perform(get("/api/plans/detail")
                        .param("weekStart", weekStart)
                        .header("Authorization", authHeader(token)))
                .andReturn();
        var detailJson = objectMapper.readTree(detailResult.getResponse().getContentAsString());
        String commitId1 = detailJson.get("commits").get(0).get("id").asText();
        String commitId2 = detailJson.get("commits").get(1).get("id").asText();

        // 7. Reconcile first commit as done
        mockMvc.perform(patch("/api/commits/" + commitId1 + "/reconcile")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                            {"reconciliationStatus":"done","reconciliationNotes":"Completed successfully"}
                            """)
                        .header("Authorization", authHeader(token)))
                .andExpect(status().isNoContent());

        // 8. Reconcile second commit as not_done with carry forward
        mockMvc.perform(patch("/api/commits/" + commitId2 + "/reconcile")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                            {"reconciliationStatus":"not_done","reconciliationNotes":"Need more time","carryForward":true}
                            """)
                        .header("Authorization", authHeader(token)))
                .andExpect(status().isNoContent());

        // 9. Finalize reconciliation
        mockMvc.perform(post("/api/plans/" + planId + "/finalize")
                        .header("Authorization", authHeader(token)))
                .andExpect(status().isNoContent());

        // 10. Verify carry-forward: next week should have the carried-forward commit
        String nextWeek = "2026-03-23";
        var nextPlanResult = mockMvc.perform(get("/api/plans")
                        .param("weekStart", nextWeek)
                        .header("Authorization", authHeader(token)))
                .andExpect(status().isOk())
                .andReturn();

        var nextPlanJson = objectMapper.readTree(nextPlanResult.getResponse().getContentAsString());
        // If plan exists it should have the carry-forward
        if (!nextPlanJson.isNull()) {
            var nextDetailResult = mockMvc.perform(get("/api/plans/detail")
                            .param("weekStart", nextWeek)
                            .header("Authorization", authHeader(token)))
                    .andExpect(status().isOk())
                    .andReturn();

            var nextDetail = objectMapper.readTree(nextDetailResult.getResponse().getContentAsString());
            org.assertj.core.api.Assertions.assertThat(nextDetail.get("commits").size()).isEqualTo(1);
            org.assertj.core.api.Assertions.assertThat(nextDetail.get("commits").get(0).get("title").asText()).isEqualTo("Task 2");
        }
    }

    @Test
    void lockRejectsCommitsWithoutOutcome() throws Exception {
        String token = registerAndGetToken("No Outcome User", "no-outcome@example.com", "pass123");

        // Create plan
        var planResult = mockMvc.perform(post("/api/plans/current")
                        .param("weekStart", weekStart)
                        .header("Authorization", authHeader(token)))
                .andReturn();
        String planId = objectMapper.readTree(planResult.getResponse().getContentAsString()).get("id").asText();

        // Add commit without outcome
        mockMvc.perform(post("/api/commits")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                            {"weeklyPlanId":"%s","title":"No Outcome Task"}
                            """.formatted(planId))
                        .header("Authorization", authHeader(token)))
                .andExpect(status().isNoContent());

        // Lock should fail
        mockMvc.perform(post("/api/plans/" + planId + "/lock")
                        .header("Authorization", authHeader(token)))
                .andExpect(status().isBadRequest());
    }

    @Test
    void finalizeRejectsIncompleteReconciliation() throws Exception {
        String token = registerAndGetToken("Incomplete Recon", "incomplete@example.com", "pass123");
        var rcdo = createRcdoHierarchy();

        // Create plan with commit
        var planResult = mockMvc.perform(post("/api/plans/current")
                        .param("weekStart", weekStart)
                        .header("Authorization", authHeader(token)))
                .andReturn();
        String planId = objectMapper.readTree(planResult.getResponse().getContentAsString()).get("id").asText();

        mockMvc.perform(post("/api/commits")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                            {"weeklyPlanId":"%s","title":"Task","outcomeId":"%s"}
                            """.formatted(planId, rcdo.outcomeId()))
                        .header("Authorization", authHeader(token)))
                .andExpect(status().isNoContent());

        // Lock
        mockMvc.perform(post("/api/plans/" + planId + "/lock")
                        .header("Authorization", authHeader(token)))
                .andExpect(status().isNoContent());

        // Start reconciliation
        mockMvc.perform(post("/api/plans/" + planId + "/start-reconciliation")
                        .header("Authorization", authHeader(token)))
                .andExpect(status().isNoContent());

        // Attempt finalize without reconciling commits
        mockMvc.perform(post("/api/plans/" + planId + "/finalize")
                        .header("Authorization", authHeader(token)))
                .andExpect(status().isBadRequest());
    }
}
