package com.weeklycommit.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.util.UUID;

@Entity
@Table(name = "plan_comments")
@Getter
@Setter
public class PlanComment extends BaseEntity {

    @Column(name = "weekly_plan_id", nullable = false)
    private UUID weeklyPlanId;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "weekly_plan_id", insertable = false, updatable = false)
    private WeeklyPlan weeklyPlan;

    @Column(name = "author_id", nullable = false)
    private UUID authorId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "author_id", insertable = false, updatable = false)
    private User author;

    @Column(name = "content", nullable = false)
    private String content;
}
