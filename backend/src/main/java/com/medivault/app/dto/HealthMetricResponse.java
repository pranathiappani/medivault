package com.medivault.app.dto;

import lombok.Builder;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Builder
public class HealthMetricResponse {
    private Long id;
    private String member;
    private String metricType;
    private String metricValue;
    private String unit;
    private LocalDateTime recordedTimestamp;
}
