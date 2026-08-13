package com.medivault.app.service;

import com.medivault.app.dto.HealthMetricRequest;
import com.medivault.app.dto.HealthMetricResponse;
import com.medivault.app.model.Account;
import com.medivault.app.model.FamilyMember;
import com.medivault.app.model.HealthMetric;
import com.medivault.app.repository.AccountRepository;
import com.medivault.app.repository.FamilyMemberRepository;
import com.medivault.app.repository.HealthMetricRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class HealthMetricService {

    private final HealthMetricRepository healthMetricRepository;
    private final FamilyMemberRepository familyMemberRepository;
    private final AccountRepository accountRepository;

    private HealthMetricResponse toResponse(HealthMetric metric) {
        String fullName = metric.getMember().getFirstName() + " " + metric.getMember().getLastName();
        return HealthMetricResponse.builder()
                .id(metric.getId())
                .member(fullName)
                .metricType(metric.getMetricType())
                .metricValue(metric.getMetricValue())
                .unit(metric.getUnit())
                .recordedTimestamp(metric.getRecordedTimestamp())
                .build();
    }

    @Transactional(readOnly = true)
    public List<HealthMetricResponse> getFamilyMetrics(String email) {
        Account account = accountRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Account not found"));

        return healthMetricRepository.findByMemberAccountIdOrderByRecordedTimestampAsc(account.getId())
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public HealthMetricResponse addMetric(String email, HealthMetricRequest request) {
        Account account = accountRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Account not found"));

        FamilyMember member = familyMemberRepository.findById(request.getMemberId())
                .orElseThrow(() -> new RuntimeException("Family member not found"));

        if (!member.getAccountId().equals(account.getId())) {
            throw new RuntimeException("Unauthorized");
        }

        String unit = switch(request.getMetricType()) {
            case "Weight" -> "lbs";
            case "Sleep" -> "hours";
            case "Blood pressure" -> "mmHg";
            default -> "";
        };

        HealthMetric metric = HealthMetric.builder()
                .member(member)
                .metricType(request.getMetricType())
                .metricValue(request.getMetricValue())
                .unit(unit)
                .recordedTimestamp(LocalDateTime.now())
                .build();

        healthMetricRepository.save(metric);
        return toResponse(metric);
    }
}
