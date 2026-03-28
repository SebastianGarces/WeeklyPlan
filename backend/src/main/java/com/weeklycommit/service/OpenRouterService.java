package com.weeklycommit.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.weeklycommit.config.AiConfig;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.web.client.ClientHttpRequestFactories;
import org.springframework.boot.web.client.ClientHttpRequestFactorySettings;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.time.Duration;
import java.util.List;
import java.util.Map;

@Service
@Slf4j
public class OpenRouterService {

    private final AiConfig aiConfig;
    private final RestClient restClient;
    private final ObjectMapper objectMapper;

    public OpenRouterService(AiConfig aiConfig, ObjectMapper objectMapper) {
        this.aiConfig = aiConfig;
        this.objectMapper = objectMapper;

        var settings = ClientHttpRequestFactorySettings.DEFAULTS
                .withConnectTimeout(Duration.ofSeconds(30))
                .withReadTimeout(Duration.ofSeconds(30));
        var requestFactory = ClientHttpRequestFactories.get(settings);

        this.restClient = RestClient.builder()
                .requestFactory(requestFactory)
                .build();
    }

    public String chatCompletion(String systemPrompt, String userPrompt) {
        return chatCompletion(systemPrompt, userPrompt, aiConfig.getMaxTokens());
    }

    public String chatCompletion(String systemPrompt, String userPrompt, int maxTokens) {
        if (!aiConfig.isEnabled()) {
            return "";
        }

        try {
            Map<String, Object> requestBody = Map.of(
                    "model", aiConfig.getModel(),
                    "messages", List.of(
                            Map.of("role", "system", "content", systemPrompt),
                            Map.of("role", "user", "content", userPrompt)
                    ),
                    "max_tokens", maxTokens,
                    "temperature", 0.3
            );

            String body = objectMapper.writeValueAsString(requestBody);

            String response = restClient.post()
                    .uri(aiConfig.getOpenrouterBaseUrl() + "/chat/completions")
                    .header("Authorization", "Bearer " + aiConfig.getOpenrouterApiKey())
                    .header("X-Title", "Weekly Commit Module")
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(body)
                    .retrieve()
                    .body(String.class);

            JsonNode root = objectMapper.readTree(response);
            return root.path("choices").path(0).path("message").path("content").asText("");
        } catch (Exception e) {
            log.error("OpenRouter API call failed: {}", e.getMessage(), e);
            return "";
        }
    }
}
