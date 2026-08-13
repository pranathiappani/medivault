package com.medivault.app.dto;

import lombok.Builder;
import lombok.Data;
import java.util.List;

@Data
@Builder
public class PrescriptionResponse {
    private Long id;
    private Long appointmentId;
    private String member;
    private String issueDate;
    private String filePath;
    private List<PrescriptionItemResponse> items;
}
