package com.weeklycommit.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.weeklycommit.entity.enums.WeekStatus;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "weekly_plans", uniqueConstraints = {
    @UniqueConstraint(name = "weekly_plans_user_week_idx", columnNames = {"user_id", "week_start_date"})
})
@NamedEntityGraph(
    name = "WeeklyPlan.withCommitsAndOutcomes",
    attributeNodes = @NamedAttributeNode(value = "commits", subgraph = "commits-with-outcome"),
    subgraphs = {
        @NamedSubgraph(name = "commits-with-outcome", attributeNodes = {
            @NamedAttributeNode(value = "outcome", subgraph = "outcome-with-do"),
            @NamedAttributeNode(value = "carriedForwardFrom", subgraph = "carried-with-plan")
        }),
        @NamedSubgraph(name = "carried-with-plan", attributeNodes = {
            @NamedAttributeNode("weeklyPlan")
        }),
        @NamedSubgraph(name = "outcome-with-do", attributeNodes = {
            @NamedAttributeNode(value = "definingObjective", subgraph = "do-with-rc")
        }),
        @NamedSubgraph(name = "do-with-rc", attributeNodes = {
            @NamedAttributeNode("rallyCry")
        })
    }
)
@Getter
@Setter
public class WeeklyPlan extends BaseEntity {

    @Column(name = "user_id", nullable = false)
    private UUID userId;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", insertable = false, updatable = false)
    private User user;

    @Column(name = "week_start_date", nullable = false)
    private LocalDate weekStartDate;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    private WeekStatus status = WeekStatus.draft;

    @Column(name = "locked_at")
    private Instant lockedAt;

    @Column(name = "reconciled_at")
    private Instant reconciledAt;

    @Column(name = "reflection_notes")
    private String reflectionNotes;

    @OneToMany(mappedBy = "weeklyPlan", fetch = FetchType.LAZY, cascade = CascadeType.ALL)
    @OrderBy("priority ASC")
    private List<WeeklyCommit> commits = new ArrayList<>();

    @JsonIgnore
    @OneToMany(mappedBy = "weeklyPlan", fetch = FetchType.LAZY, cascade = CascadeType.ALL)
    private List<PlanComment> comments = new ArrayList<>();
}
