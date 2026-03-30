package com.weeklycommit.service;

import com.weeklycommit.dto.request.*;
import com.weeklycommit.entity.DefiningObjective;
import com.weeklycommit.entity.Outcome;
import com.weeklycommit.entity.RallyCry;
import com.weeklycommit.exception.ResourceNotFoundException;
import com.weeklycommit.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final RallyCryRepository rallyCryRepository;
    private final DefiningObjectiveRepository definingObjectiveRepository;
    private final OutcomeRepository outcomeRepository;
    private final WeeklyCommitRepository weeklyCommitRepository;

    @Transactional
    public RallyCry createRallyCry(CreateRallyCryRequest request) {
        int maxSort = rallyCryRepository.findAllByOrderBySortOrderAsc().stream()
                .mapToInt(RallyCry::getSortOrder)
                .max().orElse(0);

        RallyCry rc = new RallyCry();
        rc.setName(request.name());
        rc.setDescription(request.description());
        rc.setSortOrder(maxSort + 1);
        return rallyCryRepository.save(rc);
    }

    @Transactional
    public RallyCry updateRallyCry(UUID id, UpdateRallyCryRequest request) {
        RallyCry rc = rallyCryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Rally cry not found"));

        if (request.name() != null) rc.setName(request.name());
        if (request.description() != null) rc.setDescription(request.description());
        if (request.isActive() != null) rc.setActive(request.isActive());
        if (request.sortOrder() != null) rc.setSortOrder(request.sortOrder());

        return rallyCryRepository.save(rc);
    }

    @Transactional
    public void deleteRallyCry(UUID id) {
        if (!rallyCryRepository.existsById(id)) {
            throw new ResourceNotFoundException("Rally cry not found");
        }
        rallyCryRepository.deleteById(id);
    }

    @Transactional
    public void reorderRallyCries(List<UUID> ids) {
        for (int i = 0; i < ids.size(); i++) {
            RallyCry rc = rallyCryRepository.findById(ids.get(i))
                    .orElseThrow(() -> new ResourceNotFoundException("Rally cry not found"));
            rc.setSortOrder(i + 1);
            rallyCryRepository.save(rc);
        }
    }

    @Transactional
    public DefiningObjective createDefiningObjective(CreateDefiningObjectiveRequest request) {
        int maxSort = definingObjectiveRepository.countByRallyCryId(request.rallyCryId());

        DefiningObjective dobj = new DefiningObjective();
        dobj.setRallyCryId(request.rallyCryId());
        dobj.setName(request.name());
        dobj.setDescription(request.description());
        dobj.setSortOrder(maxSort + 1);
        return definingObjectiveRepository.save(dobj);
    }

    @Transactional
    public DefiningObjective updateDefiningObjective(UUID id, UpdateDefiningObjectiveRequest request) {
        DefiningObjective dobj = definingObjectiveRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Defining objective not found"));

        if (request.name() != null) dobj.setName(request.name());
        if (request.description() != null) dobj.setDescription(request.description());
        if (request.sortOrder() != null) dobj.setSortOrder(request.sortOrder());

        return definingObjectiveRepository.save(dobj);
    }

    @Transactional
    public void deleteDefiningObjective(UUID id) {
        if (!definingObjectiveRepository.existsById(id)) {
            throw new ResourceNotFoundException("Defining objective not found");
        }
        definingObjectiveRepository.deleteById(id);
    }

    @Transactional
    public Outcome createOutcome(CreateOutcomeRequest request) {
        int maxSort = outcomeRepository.countByDefiningObjectiveId(request.definingObjectiveId());

        Outcome outcome = new Outcome();
        outcome.setDefiningObjectiveId(request.definingObjectiveId());
        outcome.setName(request.name());
        outcome.setDescription(request.description());
        outcome.setSortOrder(maxSort + 1);
        return outcomeRepository.save(outcome);
    }

    @Transactional
    public Outcome updateOutcome(UUID id, UpdateOutcomeRequest request) {
        Outcome outcome = outcomeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Outcome not found"));

        if (request.name() != null) outcome.setName(request.name());
        if (request.description() != null) outcome.setDescription(request.description());
        if (request.sortOrder() != null) outcome.setSortOrder(request.sortOrder());

        return outcomeRepository.save(outcome);
    }

    @Transactional
    public void deleteOutcome(UUID id) {
        if (!outcomeRepository.existsById(id)) {
            throw new ResourceNotFoundException("Outcome not found");
        }
        outcomeRepository.deleteById(id);
    }

    public Map<String, Long> getRallyCryImpact(UUID rallyCryId) {
        long count = weeklyCommitRepository.countByRallyCryId(rallyCryId);
        return Map.of("commitCount", count);
    }
}
