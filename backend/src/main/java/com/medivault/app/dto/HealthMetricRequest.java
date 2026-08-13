package com.medivault.app.dto;

import lombok.Data;

@Data
public class HealthMetricRequest {
    private Long memberId;
    private String metricType;
    private String metricValue;
}
