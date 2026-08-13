package com.medivault.app.repository;

import com.medivault.app.model.Medication;
import com.medivault.app.model.MedicationLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface MedicationLogRepository extends JpaRepository<MedicationLog, Long> {
    List<MedicationLog> findByMedicationMemberAccountIdAndScheduledDate(Long accountId, LocalDate date);
    Optional<MedicationLog> findByMedicationAndScheduledDateAndScheduledTime(Medication medication, LocalDate date, String time);
    List<MedicationLog> findByMedicationAndScheduledDate(Medication medication, LocalDate scheduledDate);
}
