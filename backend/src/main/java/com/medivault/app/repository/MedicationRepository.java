package com.medivault.app.repository;

import com.medivault.app.model.Account;
import com.medivault.app.model.FamilyMember;
import com.medivault.app.model.Medication;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MedicationRepository extends JpaRepository<Medication, Long> {
    List<Medication> findByMemberAccountId(Long accountId);
    List<Medication> findByMember(FamilyMember member);
}
