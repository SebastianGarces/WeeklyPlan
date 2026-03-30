package com.weeklycommit.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "rally_cries")
@Getter
@Setter
public class RallyCry extends BaseEntity {

    @Column(name = "name", nullable = false)
    private String name;

    @Column(name = "description")
    private String description;

    @Column(name = "is_active", nullable = false)
    private boolean isActive = true;

    @Column(name = "sort_order", nullable = false)
    private int sortOrder = 0;

    @JsonIgnore
    @OneToMany(mappedBy = "rallyCry", fetch = FetchType.LAZY, cascade = CascadeType.ALL)
    private Set<DefiningObjective> definingObjectives = new HashSet<>();
}
