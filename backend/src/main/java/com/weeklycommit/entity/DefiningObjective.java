package com.weeklycommit.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.util.HashSet;
import java.util.Set;
import java.util.UUID;

@Entity
@Table(name = "defining_objectives")
@Getter
@Setter
public class DefiningObjective extends BaseEntity {

    @Column(name = "rally_cry_id", nullable = false)
    private UUID rallyCryId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "rally_cry_id", insertable = false, updatable = false)
    private RallyCry rallyCry;

    @Column(name = "name", nullable = false)
    private String name;

    @Column(name = "description")
    private String description;

    @Column(name = "sort_order", nullable = false)
    private int sortOrder = 0;

    @JsonIgnore
    @OneToMany(mappedBy = "definingObjective", fetch = FetchType.LAZY, cascade = CascadeType.ALL)
    private Set<Outcome> outcomes = new HashSet<>();
}
