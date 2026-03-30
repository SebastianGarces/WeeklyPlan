package com.weeklycommit.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.util.UUID;

@Entity
@Table(name = "outcomes")
@Getter
@Setter
public class Outcome extends BaseEntity {

    @Column(name = "defining_objective_id", nullable = false)
    private UUID definingObjectiveId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "defining_objective_id", insertable = false, updatable = false)
    private DefiningObjective definingObjective;

    @Column(name = "name", nullable = false)
    private String name;

    @Column(name = "description")
    private String description;

    @Column(name = "sort_order", nullable = false)
    private int sortOrder = 0;
}
