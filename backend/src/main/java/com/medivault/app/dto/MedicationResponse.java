package com.medivault.app.dto;

import lombok.Builder;
import lombok.Data;
import java.time.LocalDate;

@Data
@Builder
public class MedicationResponse {
    private Long id;
    private String name;
    private String dose;
    private String member;
    private String initials;
    private String tone;
    private String frequency;
    private String time;
    private Integer stock;
    private Integer threshold;
    private String status;
    private LocalDate expiryDate;
}
