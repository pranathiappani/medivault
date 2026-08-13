package com.medivault.app.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;
import java.time.LocalDate;

@Entity
@Table(name = "medications")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Medication {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "member_id", nullable = false)
    private FamilyMember member;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private String dose;

    @Column(nullable = false)
    private Integer currentStock;

    @Column(nullable = false)
    private Integer refillThreshold;

    @Column(nullable = false)
    private String frequency;

    @Column(nullable = false)
    private String time;

    @Column(nullable = false)
    private Boolean isActive = true;

    @Column(columnDefinition = "TIMESTAMP")
    private LocalDateTime createdAt;
    
    @Column
    private LocalDate expiryDate;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}
