package com.weeklycommit.repository;

import com.weeklycommit.entity.RallyCry;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface RallyCryRepository extends JpaRepository<RallyCry, UUID> {

    @EntityGraph(attributePaths = {"definingObjectives", "definingObjectives.outcomes"})
    List<RallyCry> findByIsActiveTrueOrderBySortOrderAsc();

    @EntityGraph(attributePaths = {"definingObjectives", "definingObjectives.outcomes"})
    List<RallyCry> findAllByOrderBySortOrderAsc();
}
