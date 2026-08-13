package com.medivault.app.repository;

import com.medivault.app.model.Appointment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AppointmentRepository extends JpaRepository<Appointment, Long> {
    List<Appointment> findByMemberAccountIdOrderByAppointmentTimestampAsc(Long accountId);
}
