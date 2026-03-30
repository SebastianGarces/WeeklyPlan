package com.weeklycommit.service;

import com.weeklycommit.dto.response.RcdoHierarchyResponse;
import com.weeklycommit.dto.response.RcdoSearchResult;
import com.weeklycommit.entity.*;
import com.weeklycommit.repository.*;
import com.weeklycommit.test.TestDataFactory;
import jakarta.persistence.EntityManager;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

import static org.assertj.core.api.Assertions.*;

@SpringBootTest
@ActiveProfiles("test")
@Transactional
class RcdoServiceTest {

    @Autowired private RcdoService rcdoService;
    @Autowired private RallyCryRepository rallyCryRepository;
    @Autowired private DefiningObjectiveRepository definingObjectiveRepository;
    @Autowired private OutcomeRepository outcomeRepository;
    @Autowired private EntityManager em;

    @BeforeEach
    void setUp() {
        outcomeRepository.deleteAll();
        definingObjectiveRepository.deleteAll();
        rallyCryRepository.deleteAll();
        em.flush();
        em.clear();
    }

    @Test
    void getActiveHierarchy_returnsOnlyActiveItems() {
        RallyCry active = TestDataFactory.createRallyCry("Active RC", true, 1);
        active = rallyCryRepository.save(active);

        RallyCry inactive = TestDataFactory.createRallyCry("Inactive RC", false, 2);
        rallyCryRepository.save(inactive);

        em.flush();
        em.clear();

        List<RcdoHierarchyResponse> hierarchy = rcdoService.getActiveHierarchy();

        assertThat(hierarchy).hasSize(1);
        assertThat(hierarchy.get(0).name()).isEqualTo("Active RC");
    }

    @Test
    void getActiveHierarchy_returnsSortedByOrder() {
        RallyCry rc2 = TestDataFactory.createRallyCry("Second", true, 2);
        rallyCryRepository.save(rc2);

        RallyCry rc1 = TestDataFactory.createRallyCry("First", true, 1);
        rallyCryRepository.save(rc1);

        em.flush();
        em.clear();

        List<RcdoHierarchyResponse> hierarchy = rcdoService.getActiveHierarchy();

        assertThat(hierarchy).hasSize(2);
        assertThat(hierarchy.get(0).name()).isEqualTo("First");
        assertThat(hierarchy.get(1).name()).isEqualTo("Second");
    }

    @Test
    void getActiveHierarchy_includesNestedDOsAndOutcomes() {
        RallyCry rc = TestDataFactory.createRallyCry("Test RC", true, 1);
        rc = rallyCryRepository.save(rc);

        DefiningObjective dobj = TestDataFactory.createDefiningObjective(rc.getId(), "Test DO", 1);
        dobj = definingObjectiveRepository.save(dobj);

        Outcome outcome = TestDataFactory.createOutcome(dobj.getId(), "Test Outcome", 1);
        outcomeRepository.save(outcome);

        em.flush();
        em.clear();

        List<RcdoHierarchyResponse> hierarchy = rcdoService.getActiveHierarchy();

        assertThat(hierarchy).hasSize(1);
        assertThat(hierarchy.get(0).definingObjectives()).hasSize(1);
        assertThat(hierarchy.get(0).definingObjectives().get(0).name()).isEqualTo("Test DO");
        assertThat(hierarchy.get(0).definingObjectives().get(0).outcomes()).hasSize(1);
        assertThat(hierarchy.get(0).definingObjectives().get(0).outcomes().get(0).name()).isEqualTo("Test Outcome");
    }

    @Test
    void search_matchesRallyCryName_caseInsensitive() {
        RallyCry rc = TestDataFactory.createRallyCry("Revenue Growth", true, 1);
        rallyCryRepository.save(rc);
        em.flush();
        em.clear();

        List<RcdoSearchResult> results = rcdoService.search("revenue");

        assertThat(results).hasSize(1);
        assertThat(results.get(0).name()).isEqualTo("Revenue Growth");
        assertThat(results.get(0).type()).isEqualTo("rallyCry");
    }

    @Test
    void search_matchesDefiningObjectiveName() {
        RallyCry rc = TestDataFactory.createRallyCry("Revenue", true, 1);
        rc = rallyCryRepository.save(rc);

        DefiningObjective dobj = TestDataFactory.createDefiningObjective(rc.getId(), "Platform Expansion", 1);
        definingObjectiveRepository.save(dobj);
        em.flush();
        em.clear();

        List<RcdoSearchResult> results = rcdoService.search("platform");

        assertThat(results).hasSize(1);
        assertThat(results.get(0).name()).isEqualTo("Platform Expansion");
        assertThat(results.get(0).type()).isEqualTo("definingObjective");
    }

    @Test
    void search_matchesOutcomeName() {
        RallyCry rc = TestDataFactory.createRallyCry("Revenue", true, 1);
        rc = rallyCryRepository.save(rc);

        DefiningObjective dobj = TestDataFactory.createDefiningObjective(rc.getId(), "Platform", 1);
        dobj = definingObjectiveRepository.save(dobj);

        Outcome outcome = TestDataFactory.createOutcome(dobj.getId(), "Launch SSO by Q2", 1);
        outcomeRepository.save(outcome);
        em.flush();
        em.clear();

        List<RcdoSearchResult> results = rcdoService.search("SSO");

        assertThat(results).hasSize(1);
        assertThat(results.get(0).name()).isEqualTo("Launch SSO by Q2");
        assertThat(results.get(0).type()).isEqualTo("outcome");
    }

    @Test
    void search_returnsEmptyForNoMatch() {
        RallyCry rc = TestDataFactory.createRallyCry("Revenue Growth", true, 1);
        rallyCryRepository.save(rc);
        em.flush();
        em.clear();

        List<RcdoSearchResult> results = rcdoService.search("nonexistent");

        assertThat(results).isEmpty();
    }

    @Test
    void search_returnsBreadcrumbPath() {
        RallyCry rc = TestDataFactory.createRallyCry("Revenue", true, 1);
        rc = rallyCryRepository.save(rc);

        DefiningObjective dobj = TestDataFactory.createDefiningObjective(rc.getId(), "Platform", 1);
        dobj = definingObjectiveRepository.save(dobj);

        Outcome outcome = TestDataFactory.createOutcome(dobj.getId(), "SSO Launch", 1);
        outcomeRepository.save(outcome);
        em.flush();
        em.clear();

        List<RcdoSearchResult> results = rcdoService.search("SSO");

        assertThat(results).hasSize(1);
        assertThat(results.get(0).path()).isEqualTo("Revenue > Platform > SSO Launch");
    }

    @Test
    void getActiveHierarchy_returnsEmptyWhenNoActiveItems() {
        RallyCry inactive = TestDataFactory.createRallyCry("Inactive", false, 1);
        rallyCryRepository.save(inactive);
        em.flush();
        em.clear();

        List<RcdoHierarchyResponse> hierarchy = rcdoService.getActiveHierarchy();

        assertThat(hierarchy).isEmpty();
    }
}
