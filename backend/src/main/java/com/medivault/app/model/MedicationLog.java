package com.medivault.app.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "medication_logs")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MedicationLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "medication_id", nullable = false)
    private Medication medication;

    @Column(nullable = false)
    private LocalDate scheduledDate;

    @Column(nullable = false)
    private String scheduledTime;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private LogStatus status;

    @Column(columnDefinition = "TIMESTAMP")
    private LocalDateTime loggedAt;

    public enum LogStatus {
        TAKEN, MISSED, PENDING
    }

    @PrePersist
    @PreUpdate
    protected void onUpdate() {
        if (status != LogStatus.PENDING && loggedAt == null) {
            loggedAt = LocalDateTime.now();
        }
    }
}
