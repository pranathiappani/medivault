package com.medivault.app.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class PrescriptionItemResponse {
    private Long id;
    private Long prescriptionId;
    private String medicationName;
    private String dosage;
    private Integer durationDays;
    private String status;
}
