package com.weeklycommit.controller;

import com.weeklycommit.dto.response.RcdoHierarchyResponse;
import com.weeklycommit.dto.response.RcdoSearchResult;
import com.weeklycommit.service.RcdoService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/rcdo")
@RequiredArgsConstructor
public class RcdoController {

    private final RcdoService rcdoService;

    @GetMapping
    public List<RcdoHierarchyResponse> getHierarchy() {
        return rcdoService.getActiveHierarchy();
    }

    @GetMapping("/search")
    public List<RcdoSearchResult> search(@RequestParam("q") String query) {
        return rcdoService.search(query);
    }
}
