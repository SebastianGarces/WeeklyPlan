package com.weeklycommit.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.weeklycommit.config.AiConfig;
import com.weeklycommit.dto.response.ManagerInsightsResponse;
import com.weeklycommit.entity.AiInsightsCache;
import com.weeklycommit.entity.User;
import com.weeklycommit.entity.WeeklyCommit;
import com.weeklycommit.entity.WeeklyPlan;
import com.weeklycommit.entity.enums.ReconciliationStatus;
import com.weeklycommit.exception.ForbiddenException;
import com.weeklycommit.exception.ResourceNotFoundException;
import com.weeklycommit.repository.AiInsightsCacheRepository;
import com.weeklycommit.repository.UserRepository;
import com.weeklycommit.repository.WeeklyCommitRepository;
import com.weeklycommit.repository.WeeklyPlanRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.*;

@Service
@RequiredArgsConstructor
@Slf4j
public class AiInsightsService {

    private final OpenRouterService openRouterService;
    private final ManagerService managerService;
    private final AiConfig aiConfig;
    private final ObjectMapper objectMapper;
    private final AiInsightsCacheRepository aiInsightsCacheRepository;
    private final UserRepository userRepository;
    private final WeeklyPlanRepository weeklyPlanRepository;
    private final WeeklyCommitRepository weeklyCommitRepository;

    private static final ManagerInsightsResponse EMPTY_RESPONSE =
            new ManagerInsightsResponse(Collections.emptyList(), null);

    private static final String MANAGER_SYSTEM_PROMPT = """
            You are an analytics assistant for engineering managers. You analyze team \
            weekly commitment data and provide actionable insights. Be specific with \
            names, numbers, and trends. Be concise -- each insight is 1-2 sentences.

            Categorize each insight as:
            - team_trend: A pattern across the team
            - member_alert: Something notable about a specific member
            - recommendation: A specific action the manager should consider
            - positive: Something going well worth acknowledging

            Assign severity: info, warning, critical.

            Return ONLY valid JSON with this format:
            {"insights": [{"category": "...", "severity": "...", "message": "...", "detail": "..."}], "generatedAt": "ISO timestamp"}
            """;

    private static final String REPORT_SUMMARY_SYSTEM_PROMPT = """
            You are a professional team performance analyst. Write a concise executive summary \
            (2-3 paragraphs) of this team's weekly performance. Focus on: overall productivity \
            trends, notable achievements, areas of concern, and strategic alignment. Write in a \
            professional but approachable tone suitable for a weekly report email. \
            Return plain text only, no JSON or markdown formatting.
            """;

    private static final String MEMBER_SYSTEM_PROMPT = """
            You are an analytics assistant for engineering managers. You analyze an individual \
            team member's weekly commitment data and provide actionable insights. Be specific \
            with numbers and trends. Be concise -- each insight is 1-2 sentences.

            Categorize each insight as:
            - member_alert: Something notable about this member
            - recommendation: A specific action the manager should consider
            - positive: Something going well worth acknowledging
            - team_trend: A pattern relative to the team

            Assign severity: info, warning, critical.

            Return ONLY valid JSON with this format:
            {"insights": [{"category": "...", "severity": "...", "message": "...", "detail": "..."}], "generatedAt": "ISO timestamp"}
            """;

    @Transactional
    public ManagerInsightsResponse getManagerInsights(UUID managerId, LocalDate weekStart) {
        if (!aiConfig.isEnabled()) {
            return EMPTY_RESPONSE;
        }

        Map<String, Object> dashboard = managerService.getTeamDashboard(managerId, weekStart);
        String dataHash = computeDataHash(dashboard);
        String cacheKey = "manager-insights:" + managerId + ":" + weekStart;

        // Check cache
        Optional<AiInsightsCache> cached = aiInsightsCacheRepository.findByCacheKey(cacheKey);
        if (cached.isPresent()) {
            AiInsightsCache entry = cached.get();
            if (entry.getDataHash().equals(dataHash) && entry.getExpiresAt().isAfter(Instant.now())) {
                return parseCachedResponse(entry.getInsightsJson());
            }
        }

        String userPrompt = buildManagerPrompt(dashboard, weekStart);
        String aiResponse = openRouterService.chatCompletion(MANAGER_SYSTEM_PROMPT, userPrompt);
        ManagerInsightsResponse response = parseResponse(aiResponse);

        // Cache the result
        cacheResponse(cacheKey, dataHash, aiResponse);

        return response;
    }

    @Transactional
    public ManagerInsightsResponse getMemberInsights(UUID managerId, UUID memberId, LocalDate weekStart) {
        if (!aiConfig.isEnabled()) {
            return EMPTY_RESPONSE;
        }

        // Verify the manager manages this member
        User member = userRepository.findById(memberId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        if (!managerId.equals(member.getManagerId())) {
            throw new ForbiddenException();
        }

        Map<String, Object> memberDetail = managerService.getTeamMemberDetail(managerId, memberId);
        String dataHash = computeDataHash(memberDetail);
        String cacheKey = "member-insights:" + memberId + ":" + weekStart;

        // Check cache
        Optional<AiInsightsCache> cached = aiInsightsCacheRepository.findByCacheKey(cacheKey);
        if (cached.isPresent()) {
            AiInsightsCache entry = cached.get();
            if (entry.getDataHash().equals(dataHash) && entry.getExpiresAt().isAfter(Instant.now())) {
                return parseCachedResponse(entry.getInsightsJson());
            }
        }

        String userPrompt = buildMemberPrompt(memberDetail, weekStart);
        String aiResponse = openRouterService.chatCompletion(MEMBER_SYSTEM_PROMPT, userPrompt);
        ManagerInsightsResponse response = parseResponse(aiResponse);

        cacheResponse(cacheKey, dataHash, aiResponse);

        return response;
    }

    @Transactional
    public Map<String, Object> getReportSummary(UUID managerId, LocalDate weekStart) {
        if (!aiConfig.isEnabled()) {
            return Map.of("summary", "", "generatedAt", Instant.now().toString());
        }

        Map<String, Object> report = managerService.getWeeklyReport(managerId, weekStart);
        String dataHash = computeDataHash(report);
        String cacheKey = "report-summary:" + managerId + ":" + weekStart;

        // Check cache
        Optional<AiInsightsCache> cached = aiInsightsCacheRepository.findByCacheKey(cacheKey);
        if (cached.isPresent()) {
            AiInsightsCache entry = cached.get();
            if (entry.getDataHash().equals(dataHash) && entry.getExpiresAt().isAfter(Instant.now())) {
                return Map.of("summary", entry.getInsightsJson(), "generatedAt", entry.getCreatedAt().toString());
            }
        }

        String userPrompt = buildReportSummaryPrompt(report, weekStart);
        String aiResponse = openRouterService.chatCompletion(REPORT_SUMMARY_SYSTEM_PROMPT, userPrompt, 2048);

        // Cache the result
        if (aiResponse != null && !aiResponse.isBlank()) {
            try {
                Optional<AiInsightsCache> existing = aiInsightsCacheRepository.findByCacheKey(cacheKey);
                AiInsightsCache entry = existing.orElseGet(AiInsightsCache::new);
                entry.setCacheKey(cacheKey);
                entry.setInsightsJson(aiResponse);
                entry.setDataHash(dataHash);
                entry.setExpiresAt(Instant.now().plus(24, ChronoUnit.HOURS));
                aiInsightsCacheRepository.save(entry);
            } catch (Exception e) {
                log.error("Failed to cache report summary: {}", e.getMessage());
            }
        }

        return Map.of("summary", aiResponse != null ? aiResponse : "", "generatedAt", Instant.now().toString());
    }

    @SuppressWarnings("unchecked")
    private String buildReportSummaryPrompt(Map<String, Object> report, LocalDate weekStart) {
        StringBuilder sb = new StringBuilder();

        sb.append("## Weekly Team Report (").append(weekStart).append(")\n\n");
        sb.append("Total commits: ").append(report.get("totalCommits"));
        sb.append(", RCDO aligned: ").append(report.get("rcdoAlignedPercentage")).append("%");
        sb.append(", Completed: ").append(report.get("completedPercentage")).append("%\n");
        sb.append("Carry forwards: ").append(report.get("carryForwardCount")).append("\n\n");

        // Trends
        Map<String, Object> trends = (Map<String, Object>) report.get("trends");
        if (trends != null) {
            sb.append("## Week-over-Week Trends\n");
            sb.append("Commits delta: ").append(trends.get("totalCommits")).append("\n");
            sb.append("RCDO aligned delta: ").append(trends.get("rcdoAligned")).append("%\n");
            sb.append("Completed delta: ").append(trends.get("completed")).append("%\n\n");
        }

        // Team focus distribution
        Map<String, Object> focusDist = (Map<String, Object>) report.get("focusDistribution");
        if (focusDist != null) {
            sb.append("## Team Focus Distribution\n");
            Map<String, Object> strat = (Map<String, Object>) focusDist.get("strategic");
            Map<String, Object> ops = (Map<String, Object>) focusDist.get("operational");
            Map<String, Object> dev = (Map<String, Object>) focusDist.get("development");
            if (strat != null) sb.append("Strategic: ").append(strat.get("percentage")).append("%\n");
            if (ops != null) sb.append("Operational: ").append(ops.get("percentage")).append("%\n");
            if (dev != null) sb.append("Development: ").append(dev.get("percentage")).append("%\n\n");
        }

        // Per-member breakdown with commits
        List<Map<String, Object>> members = (List<Map<String, Object>>) report.get("members");
        if (members != null && !members.isEmpty()) {
            sb.append("## Per-Member Detail\n");
            for (Map<String, Object> m : members) {
                sb.append("### ").append(m.get("name"));
                sb.append(" (").append(m.get("commitCount")).append(" commits");
                sb.append(", ").append(m.get("alignmentPercentage")).append("% aligned");
                sb.append(", ").append(m.get("completionPercentage")).append("% completed)\n");

                List<Map<String, Object>> commits = (List<Map<String, Object>>) m.get("commits");
                if (commits != null) {
                    for (Map<String, Object> c : commits) {
                        sb.append("  - ").append(c.get("title"));
                        sb.append(" [").append(c.get("chessCategory")).append(", ").append(c.get("effortSize")).append("]");
                        if (c.get("reconciliationStatus") != null) {
                            sb.append(" (").append(c.get("reconciliationStatus")).append(")");
                        }
                        sb.append("\n");
                    }
                }
                sb.append("\n");
            }
        }

        // Chronic carry-forwards
        List<Map<String, Object>> chronicCfs = (List<Map<String, Object>>) report.get("chronicCarryForwards");
        if (chronicCfs != null && !chronicCfs.isEmpty()) {
            sb.append("## Chronic Carry-Forwards\n");
            for (Map<String, Object> cf : chronicCfs) {
                sb.append("- ").append(cf.get("memberName"));
                sb.append(": \"").append(cf.get("commitTitle")).append("\"");
                sb.append(" (carried ").append(cf.get("carryCount")).append(" times)\n");
            }
            sb.append("\n");
        }

        sb.append("Write a 2-3 paragraph executive summary of this team's weekly performance.\n");

        return sb.toString();
    }

    @SuppressWarnings("unchecked")
    private String buildManagerPrompt(Map<String, Object> dashboard, LocalDate weekStart) {
        StringBuilder sb = new StringBuilder();

        sb.append("## Team Stats This Week (").append(weekStart).append(")\n");
        sb.append("Total commits: ").append(dashboard.get("totalCommits"));
        sb.append(", RCDO aligned: ").append(dashboard.get("rcdoAlignedPercentage")).append("%");
        sb.append(", Completed: ").append(dashboard.get("completedPercentage")).append("%\n");
        sb.append("Carry forwards: ").append(dashboard.get("carryForwardCount")).append("\n\n");

        // Trends
        Map<String, Object> trends = (Map<String, Object>) dashboard.get("trends");
        if (trends != null) {
            sb.append("## Previous Week Comparison\n");
            sb.append("Commits delta: ").append(trends.get("totalCommits")).append("\n");
            sb.append("RCDO aligned delta: ").append(trends.get("rcdoAligned")).append("%\n");
            sb.append("Completed delta: ").append(trends.get("completed")).append("%\n");
            sb.append("Carry forward delta: ").append(trends.get("carryForward")).append("\n\n");
        }

        // Per-member breakdown
        List<Map<String, Object>> members = (List<Map<String, Object>>) dashboard.get("members");
        if (members != null && !members.isEmpty()) {
            sb.append("## Per-Member Breakdown\n");
            for (Map<String, Object> m : members) {
                sb.append("- ").append(m.get("name"));
                sb.append(": ").append(m.get("commitCount")).append(" commits");
                sb.append(", ").append(m.get("alignmentPercentage")).append("% aligned");
                sb.append(", ").append(m.get("completionPercentage")).append("% completed");
                sb.append("\n");
            }
            sb.append("\n");
        }

        // RCDO distribution
        Map<String, Object> rcdoDist = (Map<String, Object>) dashboard.get("rcdoDistribution");
        if (rcdoDist != null) {
            List<Map<String, Object>> rallyCries = (List<Map<String, Object>>) rcdoDist.get("rallyCries");
            if (rallyCries != null && !rallyCries.isEmpty()) {
                sb.append("## RCDO Distribution\n");
                for (Map<String, Object> rc : rallyCries) {
                    sb.append("- ").append(rc.get("name"));
                    sb.append(": ").append(rc.get("commitCount")).append(" commits");
                    sb.append(" (").append(rc.get("percentage")).append("%)\n");
                }
                sb.append("\n");
            }
        }

        // Chronic carry-forwards
        List<Map<String, Object>> chronicCfs = (List<Map<String, Object>>) dashboard.get("chronicCarryForwards");
        if (chronicCfs != null && !chronicCfs.isEmpty()) {
            sb.append("## Chronic Carry-Forwards (2+ weeks)\n");
            for (Map<String, Object> cf : chronicCfs) {
                sb.append("- ").append(cf.get("memberName"));
                sb.append(": \"").append(cf.get("commitTitle")).append("\"");
                sb.append(" (carried ").append(cf.get("carryCount")).append(" times)\n");
            }
            sb.append("\n");
        }

        sb.append("Generate 3-7 insights focusing on actionable patterns, risks, and wins.\n");

        return sb.toString();
    }

    @SuppressWarnings("unchecked")
    private String buildMemberPrompt(Map<String, Object> memberDetail, LocalDate weekStart) {
        StringBuilder sb = new StringBuilder();

        Map<String, Object> user = (Map<String, Object>) memberDetail.get("user");
        sb.append("## Member: ").append(user.get("name")).append(" (week of ").append(weekStart).append(")\n\n");

        // Current week
        Map<String, Object> currentWeek = (Map<String, Object>) memberDetail.get("currentWeek");
        if (currentWeek != null && !currentWeek.isEmpty()) {
            List<Map<String, Object>> commits = (List<Map<String, Object>>) currentWeek.get("commits");
            if (commits != null) {
                sb.append("## Current Week Commits (").append(commits.size()).append(")\n");
                for (Map<String, Object> c : commits) {
                    sb.append("- ").append(c.get("title"));
                    sb.append(" [").append(c.get("chessCategory")).append(", ").append(c.get("effortSize")).append("]");
                    if (c.get("reconciliationStatus") != null) {
                        sb.append(" (").append(c.get("reconciliationStatus")).append(")");
                    }
                    if (Boolean.TRUE.equals(c.get("carryForward"))) {
                        sb.append(" [CARRY FORWARD x").append(c.get("carryForwardCount")).append("]");
                    }
                    sb.append("\n");
                }
                sb.append("\n");
            }
        }

        // Focus distribution
        Map<String, Object> focusDist = (Map<String, Object>) memberDetail.get("focusDistribution");
        if (focusDist != null) {
            sb.append("## Focus Distribution\n");
            for (String cat : List.of("strategic", "operational", "development")) {
                Map<String, Object> catData = (Map<String, Object>) focusDist.get(cat);
                if (catData != null) {
                    sb.append("- ").append(cat).append(": ").append(catData.get("count"))
                            .append(" (").append(catData.get("percentage")).append("%)\n");
                }
            }
            sb.append("\n");
        }

        // Performance analytics
        Map<String, Object> perf = (Map<String, Object>) memberDetail.get("performanceAnalytics");
        if (perf != null) {
            sb.append("## Performance Analytics\n");
            sb.append("Average completion: ").append(perf.get("avgCompletion")).append("%\n");
            sb.append("Average alignment: ").append(perf.get("avgAlignment")).append("%\n");
            sb.append("Current completion: ").append(perf.get("currentCompletion")).append("%\n");
            sb.append("Current alignment: ").append(perf.get("currentAlignment")).append("%\n\n");
        }

        // History
        List<Map<String, Object>> history = (List<Map<String, Object>>) memberDetail.get("history");
        if (history != null && !history.isEmpty()) {
            sb.append("## Reconciliation History (last ").append(Math.min(history.size(), 8)).append(" weeks)\n");
            for (int i = 0; i < Math.min(history.size(), 8); i++) {
                Map<String, Object> h = history.get(i);
                sb.append("- ").append(h.get("weekStartDate"));
                sb.append(": ").append(h.get("summary"));
                sb.append(" (").append(h.get("status")).append(")\n");
            }
            sb.append("\n");
        }

        sb.append("Generate 3-5 insights about this team member's patterns, risks, and strengths.\n");

        return sb.toString();
    }

    private String computeDataHash(Map<String, Object> data) {
        try {
            String json = objectMapper.writeValueAsString(data);
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(json.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(hash);
        } catch (Exception e) {
            log.error("Failed to compute data hash: {}", e.getMessage());
            return UUID.randomUUID().toString();
        }
    }

    private ManagerInsightsResponse parseResponse(String aiResponse) {
        if (aiResponse == null || aiResponse.isBlank()) {
            return EMPTY_RESPONSE;
        }

        try {
            String json = aiResponse.strip();
            if (json.startsWith("```")) {
                json = json.replaceFirst("```(?:json)?\\s*", "").replaceFirst("\\s*```$", "");
            }
            return objectMapper.readValue(json, ManagerInsightsResponse.class);
        } catch (Exception e) {
            log.error("Failed to parse AI insights response: {}", e.getMessage());
            return EMPTY_RESPONSE;
        }
    }

    private ManagerInsightsResponse parseCachedResponse(String cachedJson) {
        try {
            return objectMapper.readValue(cachedJson, ManagerInsightsResponse.class);
        } catch (Exception e) {
            log.error("Failed to parse cached insights: {}", e.getMessage());
            return EMPTY_RESPONSE;
        }
    }

    private void cacheResponse(String cacheKey, String dataHash, String aiResponse) {
        if (aiResponse == null || aiResponse.isBlank()) {
            return;
        }

        try {
            // Parse to validate it's valid before caching
            ManagerInsightsResponse parsed = parseResponse(aiResponse);
            if (parsed.insights().isEmpty()) {
                return;
            }

            String jsonToCache = objectMapper.writeValueAsString(parsed);

            Optional<AiInsightsCache> existing = aiInsightsCacheRepository.findByCacheKey(cacheKey);
            AiInsightsCache entry = existing.orElseGet(AiInsightsCache::new);
            entry.setCacheKey(cacheKey);
            entry.setInsightsJson(jsonToCache);
            entry.setDataHash(dataHash);
            entry.setExpiresAt(Instant.now().plus(24, ChronoUnit.HOURS));
            aiInsightsCacheRepository.save(entry);
        } catch (Exception e) {
            log.error("Failed to cache AI insights: {}", e.getMessage());
        }
    }
}
