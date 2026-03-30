package com.weeklycommit.repository;

import com.weeklycommit.entity.WeeklyPlan;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface WeeklyPlanRepository extends JpaRepository<WeeklyPlan, UUID> {

    Optional<WeeklyPlan> findByUserIdAndWeekStartDate(UUID userId, LocalDate weekStartDate);

    @EntityGraph("WeeklyPlan.withCommitsAndOutcomes")
    @Query("SELECT wp FROM WeeklyPlan wp WHERE wp.userId = :userId AND wp.weekStartDate = :weekStart")
    Optional<WeeklyPlan> findWithFullTree(@Param("userId") UUID userId, @Param("weekStart") LocalDate weekStart);

    @Query("SELECT wp FROM WeeklyPlan wp LEFT JOIN FETCH wp.commits WHERE wp.userId = :userId AND wp.weekStartDate = :weekStart")
    Optional<WeeklyPlan> findWithCommits(@Param("userId") UUID userId, @Param("weekStart") LocalDate weekStart);

    @Query("SELECT wp FROM WeeklyPlan wp LEFT JOIN FETCH wp.commits WHERE wp.id = :id")
    Optional<WeeklyPlan> findByIdWithCommits(@Param("id") UUID id);

    List<WeeklyPlan> findByUserIdOrderByWeekStartDateDesc(UUID userId);

    @Query("SELECT wp FROM WeeklyPlan wp LEFT JOIN FETCH wp.commits WHERE wp.userId IN :userIds AND wp.weekStartDate = :weekStart")
    List<WeeklyPlan> findByUserIdsAndWeekStartDate(@Param("userIds") List<UUID> userIds, @Param("weekStart") LocalDate weekStart);
}
