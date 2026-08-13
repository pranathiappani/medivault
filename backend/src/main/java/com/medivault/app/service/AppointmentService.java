package com.medivault.app.service;

import com.medivault.app.dto.AppointmentRequest;
import com.medivault.app.dto.AppointmentResponse;
import com.medivault.app.model.Account;
import com.medivault.app.model.Appointment;
import com.medivault.app.model.FamilyMember;
import com.medivault.app.repository.AccountRepository;
import com.medivault.app.repository.AppointmentRepository;
import com.medivault.app.repository.FamilyMemberRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AppointmentService {

    private final AppointmentRepository appointmentRepository;
    private final FamilyMemberRepository familyMemberRepository;
    private final AccountRepository accountRepository;

    private String getInitials(String firstName, String lastName) {
        String initials = "";
        if (firstName != null && !firstName.isEmpty()) {
            initials += firstName.substring(0, 1).toUpperCase();
        }
        if (lastName != null && !lastName.isEmpty()) {
            initials += lastName.substring(0, 1).toUpperCase();
        }
        return initials.isEmpty() ? "U" : initials;
    }

    private String getTone(FamilyMember.Relationship relationship) {
        if (relationship == null) return "bg-brand/15 text-brand";
        return switch (relationship) {
            case SELF -> "bg-brand/15 text-brand";
            case SPOUSE -> "bg-accent-lilac text-accent-purple";
            case CHILD -> "bg-accent-yellow text-amber-700";
            case PARENT -> "bg-accent-blue text-blue-700";
            default -> "bg-brand/15 text-brand";
        };
    }

    private AppointmentResponse toResponse(Appointment apt) {
        String fullName = apt.getMember().getFirstName() + " " + apt.getMember().getLastName();
        return AppointmentResponse.builder()
                .id(apt.getId())
                .member(fullName)
                .initials(getInitials(apt.getMember().getFirstName(), apt.getMember().getLastName()))
                .tone(getTone(apt.getMember().getRelationshipToOwner()))
                .doctorName(apt.getDoctorName())
                .specialty(apt.getSpecialty())
                .appointmentTimestamp(apt.getAppointmentTimestamp())
                .reason(apt.getReason())
                .status(apt.getStatus().name())
                .location(apt.getLocation())
                .build();
    }

    @Transactional(readOnly = true)
    public List<AppointmentResponse> getFamilyAppointments(String email) {
        Account account = accountRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Account not found"));

        return appointmentRepository.findByMemberAccountIdOrderByAppointmentTimestampAsc(account.getId())
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public AppointmentResponse addAppointment(String email, AppointmentRequest request) {
        Account account = accountRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Account not found"));

        FamilyMember member = familyMemberRepository.findById(request.getMemberId())
                .orElseThrow(() -> new RuntimeException("Family member not found"));

        if (!member.getAccountId().equals(account.getId())) {
            throw new RuntimeException("Unauthorized");
        }

        Appointment apt = Appointment.builder()
                .member(member)
                .doctorName(request.getDoctorName())
                .specialty(request.getSpecialty())
                .appointmentTimestamp(request.getAppointmentTimestamp())
                .reason(request.getReason())
                .location(request.getLocation())
                .status(Appointment.Status.SCHEDULED)
                .build();

        appointmentRepository.save(apt);
        return toResponse(apt);
    }

    @Transactional
    public AppointmentResponse updateStatus(String email, Long id, String statusStr) {
        Account account = accountRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Account not found"));

        Appointment apt = appointmentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Appointment not found"));

        if (!apt.getMember().getAccountId().equals(account.getId())) {
            throw new RuntimeException("Unauthorized");
        }

        apt.setStatus(Appointment.Status.valueOf(statusStr.toUpperCase()));
        appointmentRepository.save(apt);
        
        return toResponse(apt);
    }
}
