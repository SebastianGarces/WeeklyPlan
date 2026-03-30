package com.weeklycommit.service;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${app.report.from-email:noreply@weeklycommit.app}")
    private String fromEmail;

    public void sendWeeklyReport(String toEmail, String managerName, String weekRange, String summary) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setFrom(fromEmail);
            helper.setTo(toEmail);
            helper.setSubject("Weekly Team Report - " + weekRange);

            String htmlContent = buildReportHtml(managerName, weekRange, summary);
            helper.setText(htmlContent, true);

            mailSender.send(message);
            log.info("Weekly report email sent to {} for week {}", toEmail, weekRange);
        } catch (MessagingException e) {
            log.error("Failed to send weekly report email to {}: {}", toEmail, e.getMessage(), e);
        }
    }

    private String buildReportHtml(String managerName, String weekRange, String summary) {
        return """
                <!DOCTYPE html>
                <html>
                <head>
                    <meta charset="UTF-8">
                    <style>
                        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; margin: 0; padding: 0; background-color: #f5f5f5; }
                        .container { max-width: 600px; margin: 0 auto; padding: 24px; }
                        .card { background: white; border-radius: 8px; padding: 32px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
                        .header { color: #1a1a1a; font-size: 24px; font-weight: 600; margin-bottom: 8px; }
                        .subheader { color: #666; font-size: 14px; margin-bottom: 24px; }
                        .summary { color: #333; font-size: 15px; line-height: 1.6; white-space: pre-wrap; }
                        .footer { margin-top: 24px; padding-top: 16px; border-top: 1px solid #eee; color: #999; font-size: 12px; }
                        .cta { display: inline-block; margin-top: 16px; padding: 10px 20px; background-color: #2563eb; color: white; text-decoration: none; border-radius: 6px; font-size: 14px; font-weight: 500; }
                    </style>
                </head>
                <body>
                    <div class="container">
                        <div class="card">
                            <div class="header">Weekly Team Report</div>
                            <div class="subheader">Hi %s — here's your team summary for %s</div>
                            <div class="summary">%s</div>
                            <a href="#" class="cta">View Full Report</a>
                            <div class="footer">
                                You're receiving this because you subscribed to weekly team reports.
                                To unsubscribe, visit your report settings.
                            </div>
                        </div>
                    </div>
                </body>
                </html>
                """.formatted(managerName, weekRange, summary);
    }
}
