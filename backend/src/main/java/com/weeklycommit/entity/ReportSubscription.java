package com.weeklycommit.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "report_subscriptions")
@Getter
@Setter
public class ReportSubscription extends BaseEntity {

    @Column(name = "user_id", nullable = false, unique = true)
    private UUID userId;

    @Column(name = "is_active", nullable = false)
    private boolean isActive = true;

    @Column(name = "last_sent_at")
    private Instant lastSentAt;
}
