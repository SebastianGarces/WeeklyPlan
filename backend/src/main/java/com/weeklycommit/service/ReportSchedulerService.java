package com.weeklycommit.service;

import com.weeklycommit.entity.ReportSubscription;
import com.weeklycommit.entity.User;
import com.weeklycommit.repository.ReportSubscriptionRepository;
import com.weeklycommit.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.LocalDate;
import java.time.DayOfWeek;
import java.time.temporal.TemporalAdjusters;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Slf4j
public class ReportSchedulerService {

    private final ReportSubscriptionRepository reportSubscriptionRepository;
    private final UserRepository userRepository;
    private final AiInsightsService aiInsightsService;
    private final EmailService emailService;

    @Value("${app.report.enabled:false}")
    private boolean reportEnabled;

    @Scheduled(cron = "0 0 9 * * MON")
    public void sendWeeklyReports() {
        if (!reportEnabled) {
            log.debug("Weekly report emails disabled, skipping");
            return;
        }

        log.info("Starting weekly report email dispatch");

        List<ReportSubscription> activeSubscriptions = reportSubscriptionRepository.findByIsActiveTrue();
        // Determine the previous week's Monday as the report week
        LocalDate previousWeekStart = LocalDate.now()
                .with(TemporalAdjusters.previous(DayOfWeek.MONDAY));

        String weekRange = previousWeekStart + " to " + previousWeekStart.plusDays(6);

        int sent = 0;
        int failed = 0;

        for (ReportSubscription subscription : activeSubscriptions) {
            try {
                Optional<User> userOpt = userRepository.findById(subscription.getUserId());
                if (userOpt.isEmpty()) {
                    log.warn("User not found for subscription: {}", subscription.getUserId());
                    continue;
                }

                User user = userOpt.get();

                // Generate the AI summary
                Map<String, Object> summaryResult = aiInsightsService.getReportSummary(
                        user.getId(), previousWeekStart);
                String summary = (String) summaryResult.getOrDefault("summary", "");

                if (summary.isBlank()) {
                    log.warn("Empty report summary for user {}, skipping email", user.getId());
                    continue;
                }

                // Send the email
                emailService.sendWeeklyReport(user.getEmail(), user.getName(), weekRange, summary);

                // Update last sent timestamp
                subscription.setLastSentAt(Instant.now());
                reportSubscriptionRepository.save(subscription);
                sent++;
            } catch (Exception e) {
                log.error("Failed to send weekly report for subscription {}: {}",
                        subscription.getId(), e.getMessage(), e);
                failed++;
            }
        }

        log.info("Weekly report dispatch complete: {} sent, {} failed out of {} active subscriptions",
                sent, failed, activeSubscriptions.size());
    }
}
