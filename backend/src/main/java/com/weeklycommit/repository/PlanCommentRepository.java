package com.weeklycommit.repository;

import com.weeklycommit.entity.PlanComment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.UUID;

public interface PlanCommentRepository extends JpaRepository<PlanComment, UUID> {

    @Query("SELECT pc FROM PlanComment pc LEFT JOIN FETCH pc.author WHERE pc.weeklyPlanId = :planId ORDER BY pc.createdAt ASC")
    List<PlanComment> findByWeeklyPlanIdWithAuthor(@Param("planId") UUID planId);
}
