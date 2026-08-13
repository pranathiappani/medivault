package com.medivault.app.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class DoseResponse {
    private Long id; // The medication log id, or a synthetic id if PENDING
    private Long medicationId;
    private String time;
    private String name;
    private String dose;
    private String member;
    private String initials;
    private String tone;
    private String status; // TAKEN, MISSED, PENDING
}
