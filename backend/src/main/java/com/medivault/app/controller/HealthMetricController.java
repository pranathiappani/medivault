package com.medivault.app.controller;

import com.medivault.app.dto.HealthMetricRequest;
import com.medivault.app.dto.HealthMetricResponse;
import com.medivault.app.service.HealthMetricService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/metrics")
@RequiredArgsConstructor
public class HealthMetricController {

    private final HealthMetricService healthMetricService;

    @GetMapping
    public ResponseEntity<List<HealthMetricResponse>> getFamilyMetrics(Authentication authentication) {
        return ResponseEntity.ok(healthMetricService.getFamilyMetrics(authentication.getName()));
    }

    @PostMapping
    public ResponseEntity<HealthMetricResponse> addMetric(Authentication authentication, @RequestBody HealthMetricRequest request) {
        return ResponseEntity.ok(healthMetricService.addMetric(authentication.getName(), request));
    }
}
