package com.medivault.app.dto;

import lombok.Data;
import java.time.LocalDate;

@Data
public class MedicationRequest {
    private String name;
    private String dose;
    private Long memberId;
    private String memberName; // Just in case, if they pass name instead of ID
    private Integer currentStock;
    private Integer refillThreshold;
    private String frequency;
    private String time;
    private LocalDate expiryDate;
}
