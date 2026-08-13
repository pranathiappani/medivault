package com.medivault.app.repository;

import com.medivault.app.model.MedicalReport;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MedicalReportRepository extends JpaRepository<MedicalReport, Long> {
    List<MedicalReport> findByMemberAccountIdOrderByCreatedAtDesc(Long accountId);
}
