package com.weeklycommit.controller;

import com.weeklycommit.entity.ReportSubscription;
import com.weeklycommit.repository.ReportSubscriptionRepository;
import com.weeklycommit.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/reports")
@RequiredArgsConstructor
public class ReportController {

    private final ReportSubscriptionRepository reportSubscriptionRepository;

    @GetMapping("/subscriptions")
    public Map<String, Object> getSubscription(
            @AuthenticationPrincipal UserPrincipal principal) {
        Optional<ReportSubscription> sub = reportSubscriptionRepository.findByUserId(principal.id());
        boolean subscribed = sub.isPresent() && sub.get().isActive();
        return Map.of("subscribed", subscribed);
    }

    @PostMapping("/subscriptions")
    public Map<String, Object> subscribe(
            @AuthenticationPrincipal UserPrincipal principal) {
        Optional<ReportSubscription> existing = reportSubscriptionRepository.findByUserId(principal.id());
        ReportSubscription sub;
        if (existing.isPresent()) {
            sub = existing.get();
            sub.setActive(true);
        } else {
            sub = new ReportSubscription();
            sub.setUserId(principal.id());
            sub.setActive(true);
        }
        reportSubscriptionRepository.save(sub);
        return Map.of("subscribed", true);
    }

    @DeleteMapping("/subscriptions")
    public Map<String, Object> unsubscribe(
            @AuthenticationPrincipal UserPrincipal principal) {
        Optional<ReportSubscription> existing = reportSubscriptionRepository.findByUserId(principal.id());
        if (existing.isPresent()) {
            ReportSubscription sub = existing.get();
            sub.setActive(false);
            reportSubscriptionRepository.save(sub);
        }
        return Map.of("subscribed", false);
    }
}
