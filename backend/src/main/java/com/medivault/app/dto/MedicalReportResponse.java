package com.medivault.app.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class MedicalReportResponse {
    private Long id;
    private String title;
    private String type;
    private String member;
    private String date;
    private String size;
    private String filePath;
}
