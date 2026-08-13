package com.medivault.app.repository;

import com.medivault.app.model.HealthMetric;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface HealthMetricRepository extends JpaRepository<HealthMetric, Long> {
    List<HealthMetric> findByMemberAccountIdOrderByRecordedTimestampAsc(Long accountId);
}
