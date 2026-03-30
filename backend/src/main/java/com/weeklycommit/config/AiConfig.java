package com.weeklycommit.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

@Configuration
@ConfigurationProperties(prefix = "app.ai")
@Getter
@Setter
public class AiConfig {
    private String openrouterApiKey;
    private String openrouterBaseUrl;
    private String model;
    private int maxTokens;
    private boolean enabled;
}
