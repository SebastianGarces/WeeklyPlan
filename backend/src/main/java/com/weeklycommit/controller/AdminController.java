package com.weeklycommit.controller;

import com.weeklycommit.dto.request.*;
import com.weeklycommit.dto.response.RcdoHierarchyResponse;
import com.weeklycommit.entity.DefiningObjective;
import com.weeklycommit.entity.Outcome;
import com.weeklycommit.entity.RallyCry;
import com.weeklycommit.service.AdminService;
import com.weeklycommit.service.RcdoService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;
    private final RcdoService rcdoService;

    @GetMapping("/rcdo")
    public List<RcdoHierarchyResponse> getAdminRcdoHierarchy() {
        return rcdoService.getFullHierarchy();
    }

    @PostMapping("/rally-cries")
    @ResponseStatus(HttpStatus.CREATED)
    public RallyCry createRallyCry(@Valid @RequestBody CreateRallyCryRequest request) {
        return adminService.createRallyCry(request);
    }

    @PatchMapping("/rally-cries/{id}")
    public RallyCry updateRallyCry(@PathVariable UUID id, @RequestBody UpdateRallyCryRequest request) {
        return adminService.updateRallyCry(id, request);
    }

    @DeleteMapping("/rally-cries/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteRallyCry(@PathVariable UUID id) {
        adminService.deleteRallyCry(id);
    }

    @PutMapping("/rally-cries/reorder")
    public void reorderRallyCries(@Valid @RequestBody ReorderRequest request) {
        adminService.reorderRallyCries(request.ids());
    }

    @PostMapping("/defining-objectives")
    @ResponseStatus(HttpStatus.CREATED)
    public DefiningObjective createDefiningObjective(@Valid @RequestBody CreateDefiningObjectiveRequest request) {
        return adminService.createDefiningObjective(request);
    }

    @PatchMapping("/defining-objectives/{id}")
    public DefiningObjective updateDefiningObjective(@PathVariable UUID id, @RequestBody UpdateDefiningObjectiveRequest request) {
        return adminService.updateDefiningObjective(id, request);
    }

    @DeleteMapping("/defining-objectives/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteDefiningObjective(@PathVariable UUID id) {
        adminService.deleteDefiningObjective(id);
    }

    @PostMapping("/outcomes")
    @ResponseStatus(HttpStatus.CREATED)
    public Outcome createOutcome(@Valid @RequestBody CreateOutcomeRequest request) {
        return adminService.createOutcome(request);
    }

    @PatchMapping("/outcomes/{id}")
    public Outcome updateOutcome(@PathVariable UUID id, @RequestBody UpdateOutcomeRequest request) {
        return adminService.updateOutcome(id, request);
    }

    @DeleteMapping("/outcomes/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteOutcome(@PathVariable UUID id) {
        adminService.deleteOutcome(id);
    }

    @GetMapping("/rally-cries/{id}/impact")
    public Map<String, Long> getRallyCryImpact(@PathVariable UUID id) {
        return adminService.getRallyCryImpact(id);
    }
}
