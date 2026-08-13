package com.medivault.app.repository;

import com.medivault.app.model.PrescriptionItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PrescriptionItemRepository extends JpaRepository<PrescriptionItem, Long> {
    List<PrescriptionItem> findByPrescriptionMemberAccountId(Long accountId);
    List<PrescriptionItem> findByPrescriptionMemberAccountIdAndStatus(Long accountId, String status);
}
