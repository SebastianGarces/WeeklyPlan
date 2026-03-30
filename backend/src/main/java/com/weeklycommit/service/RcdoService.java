package com.weeklycommit.service;

import com.weeklycommit.dto.response.RcdoHierarchyResponse;
import com.weeklycommit.dto.response.RcdoSearchResult;
import com.weeklycommit.entity.RallyCry;
import com.weeklycommit.repository.RallyCryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class RcdoService {

    private final RallyCryRepository rallyCryRepository;

    public List<RcdoHierarchyResponse> getActiveHierarchy() {
        return rallyCryRepository.findByIsActiveTrueOrderBySortOrderAsc()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public List<RcdoHierarchyResponse> getFullHierarchy() {
        return rallyCryRepository.findAllByOrderBySortOrderAsc()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public List<RcdoSearchResult> search(String query) {
        var hierarchy = getActiveHierarchy();
        String lowerQuery = query.toLowerCase();
        List<RcdoSearchResult> results = new ArrayList<>();

        for (var rc : hierarchy) {
            if (rc.name().toLowerCase().contains(lowerQuery)) {
                results.add(new RcdoSearchResult(rc.id(), rc.name(), "rallyCry", rc.name()));
            }
            for (var dobj : rc.definingObjectives()) {
                if (dobj.name().toLowerCase().contains(lowerQuery)) {
                    results.add(new RcdoSearchResult(dobj.id(), dobj.name(), "definingObjective",
                            rc.name() + " > " + dobj.name()));
                }
                for (var outcome : dobj.outcomes()) {
                    if (outcome.name().toLowerCase().contains(lowerQuery)) {
                        results.add(new RcdoSearchResult(outcome.id(), outcome.name(), "outcome",
                                rc.name() + " > " + dobj.name() + " > " + outcome.name()));
                    }
                }
            }
        }

        return results;
    }

    private RcdoHierarchyResponse toResponse(RallyCry rc) {
        var dos = rc.getDefiningObjectives().stream()
                .sorted(Comparator.comparingInt(d -> d.getSortOrder()))
                .map(dobj -> new RcdoHierarchyResponse.DefiningObjectiveResponse(
                        dobj.getId().toString(),
                        dobj.getRallyCryId().toString(),
                        dobj.getName(),
                        dobj.getDescription(),
                        dobj.getSortOrder(),
                        dobj.getOutcomes().stream()
                                .sorted(Comparator.comparingInt(o -> o.getSortOrder()))
                                .map(o -> new RcdoHierarchyResponse.OutcomeResponse(
                                        o.getId().toString(),
                                        o.getDefiningObjectiveId().toString(),
                                        o.getName(),
                                        o.getDescription(),
                                        o.getSortOrder()
                                ))
                                .toList()
                ))
                .toList();

        return new RcdoHierarchyResponse(
                rc.getId().toString(),
                rc.getName(),
                rc.getDescription(),
                rc.isActive(),
                rc.getSortOrder(),
                dos
        );
    }
}
