package com.weeklycommit.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.weeklycommit.entity.enums.ChessCategory;
import com.weeklycommit.entity.enums.EffortSize;
import com.weeklycommit.entity.enums.ReconciliationStatus;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.util.Map;
import java.util.UUID;

@Entity
@Table(name = "weekly_commits")
@Getter
@Setter
public class WeeklyCommit extends BaseEntity {

    @Column(name = "weekly_plan_id", nullable = false)
    private UUID weeklyPlanId;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "weekly_plan_id", insertable = false, updatable = false)
    private WeeklyPlan weeklyPlan;

    @Column(name = "outcome_id")
    private UUID outcomeId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "outcome_id", insertable = false, updatable = false)
    private Outcome outcome;

    @Column(name = "title", nullable = false)
    private String title;

    @Column(name = "description")
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(name = "chess_category", nullable = false)
    private ChessCategory chessCategory = ChessCategory.operational;

    @Column(name = "priority", nullable = false)
    private int priority = 1;

    @Enumerated(EnumType.STRING)
    @Column(name = "effort_size", nullable = false)
    private EffortSize effortSize = EffortSize.M;

    @Enumerated(EnumType.STRING)
    @Column(name = "reconciliation_status")
    private ReconciliationStatus reconciliationStatus;

    @Column(name = "reconciliation_notes")
    private String reconciliationNotes;

    @Column(name = "carry_forward", nullable = false)
    private boolean carryForward = false;

    @Column(name = "carry_forward_count", nullable = false)
    private int carryForwardCount = 0;

    @Column(name = "carried_forward_from_id")
    private UUID carriedForwardFromId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "carried_forward_from_id", insertable = false, updatable = false)
    private WeeklyCommit carriedForwardFrom;

    @JsonProperty("weeklyPlanSummary")
    public Map<String, String> getWeeklyPlanSummary() {
        try {
            if (weeklyPlan != null && weeklyPlan.getWeekStartDate() != null) {
                return Map.of("weekStartDate", weeklyPlan.getWeekStartDate().toString());
            }
        } catch (Exception ignored) {
        }
        return null;
    }
}
