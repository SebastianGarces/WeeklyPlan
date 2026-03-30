package com.weeklycommit.repository;

import com.weeklycommit.entity.AiInsightsCache;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

public interface AiInsightsCacheRepository extends JpaRepository<AiInsightsCache, UUID> {

    Optional<AiInsightsCache> findByCacheKey(String cacheKey);

    void deleteByExpiresAtBefore(Instant now);
}
