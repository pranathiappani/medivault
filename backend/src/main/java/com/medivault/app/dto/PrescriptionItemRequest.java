package com.medivault.app.dto;

import lombok.Data;

@Data
public class PrescriptionItemRequest {
    private String medicationName;
    private String dosage;
    private Integer durationDays;
}
