package com.weeklycommit.repository;

import com.weeklycommit.entity.DefiningObjective;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface DefiningObjectiveRepository extends JpaRepository<DefiningObjective, UUID> {

    int countByRallyCryId(UUID rallyCryId);
}
