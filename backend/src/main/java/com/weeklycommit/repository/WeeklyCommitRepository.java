package com.weeklycommit.repository;

import com.weeklycommit.entity.WeeklyCommit;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.UUID;

public interface WeeklyCommitRepository extends JpaRepository<WeeklyCommit, UUID> {

    List<WeeklyCommit> findByWeeklyPlanId(UUID weeklyPlanId);

    @Query("SELECT COALESCE(MAX(wc.priority), 0) FROM WeeklyCommit wc WHERE wc.weeklyPlanId = :planId")
    int findMaxPriorityByPlanId(@Param("planId") UUID planId);

    @Query("SELECT COUNT(wc) FROM WeeklyCommit wc WHERE wc.outcome.definingObjective.rallyCry.id = :rallyCryId")
    long countByRallyCryId(@Param("rallyCryId") UUID rallyCryId);

    @Query(value = """
        WITH RECURSIVE chain AS (
            SELECT wc.id, wc.title, wc.carried_forward_from_id, wc.weekly_plan_id,
                   wc.reconciliation_status, wc.reconciliation_notes, 0 AS depth
            FROM weekly_commits wc WHERE wc.id = :commitId
            UNION ALL
            SELECT wc.id, wc.title, wc.carried_forward_from_id, wc.weekly_plan_id,
                   wc.reconciliation_status, wc.reconciliation_notes, chain.depth + 1
            FROM weekly_commits wc
            JOIN chain ON chain.carried_forward_from_id = wc.id
        )
        SELECT * FROM chain ORDER BY depth ASC
        """, nativeQuery = true)
    List<Object[]> findCarryForwardChain(@Param("commitId") UUID commitId);

    @Query("SELECT wc FROM WeeklyCommit wc WHERE wc.carryForwardCount >= :minCount AND wc.weeklyPlan.id IN :planIds")
    List<WeeklyCommit> findChronicCarryForwards(@Param("planIds") List<UUID> planIds, @Param("minCount") int minCount);
}
