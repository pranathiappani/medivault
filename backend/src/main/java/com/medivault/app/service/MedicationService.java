package com.medivault.app.service;

import com.medivault.app.dto.DoseResponse;
import com.medivault.app.dto.MedicationRequest;
import com.medivault.app.dto.MedicationResponse;
import com.medivault.app.model.Account;
import com.medivault.app.model.FamilyMember;
import com.medivault.app.model.Medication;
import com.medivault.app.model.MedicationLog;
import com.medivault.app.repository.AccountRepository;
import com.medivault.app.repository.FamilyMemberRepository;
import com.medivault.app.repository.MedicationLogRepository;
import com.medivault.app.repository.MedicationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class MedicationService {

    private final MedicationRepository medicationRepository;
    private final MedicationLogRepository medicationLogRepository;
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
        if (initials.isEmpty()) {
            return "U";
        }
        return initials;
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

    private MedicationResponse toMedicationResponse(Medication med) {
        String fullName = med.getMember().getFirstName() + " " + med.getMember().getLastName();
        String status = med.getCurrentStock() <= med.getRefillThreshold() ? "Low stock" : "Active";
        
        return MedicationResponse.builder()
                .id(med.getId())
                .name(med.getName())
                .dose(med.getDose())
                .member(fullName)
                .initials(getInitials(med.getMember().getFirstName(), med.getMember().getLastName()))
                .tone(getTone(med.getMember().getRelationshipToOwner()))
                .frequency(med.getFrequency())
                .time(med.getTime())
                .stock(med.getCurrentStock())
                .threshold(med.getRefillThreshold())
                .status(status)
                .expiryDate(med.getExpiryDate())
                .build();
    }

    @Transactional(readOnly = true)
    public List<MedicationResponse> getFamilyMedications(String email) {
        Account account = accountRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Account not found"));
        
        return medicationRepository.findByMemberAccountId(account.getId()).stream()
                .map(this::toMedicationResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public MedicationResponse addMedication(String email, MedicationRequest request) {
        Account account = accountRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Account not found"));
                
        FamilyMember member = familyMemberRepository.findById(request.getMemberId())
                .orElseThrow(() -> new RuntimeException("Family member not found"));
                
        if (!member.getAccountId().equals(account.getId())) {
            throw new RuntimeException("Unauthorized");
        }

        Medication med = Medication.builder()
                .member(member)
                .name(request.getName())
                .dose(request.getDose())
                .currentStock(request.getCurrentStock() != null ? request.getCurrentStock() : 30)
                .refillThreshold(request.getRefillThreshold() != null ? request.getRefillThreshold() : 10)
                .frequency(request.getFrequency())
                .time(request.getTime())
                .isActive(true)
                .expiryDate(request.getExpiryDate())
                .build();
                
        medicationRepository.save(med);
        return toMedicationResponse(med);
    }

    @Transactional
    public MedicationResponse logRefill(String email, Long id, int amount) {
        Account account = accountRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Account not found"));
                
        Medication med = medicationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Medication not found"));
                
        if (!med.getMember().getAccountId().equals(account.getId())) {
            throw new RuntimeException("Unauthorized");
        }
        
        med.setCurrentStock(med.getCurrentStock() + amount);
        medicationRepository.save(med);
        
        return toMedicationResponse(med);
    }

    @Transactional
    public List<DoseResponse> getTodaySchedule(String email) {
        Account account = accountRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Account not found"));
        
        LocalDate today = LocalDate.now();
        List<Medication> activeMeds = medicationRepository.findByMemberAccountId(account.getId());
        List<DoseResponse> schedule = new ArrayList<>();
        
        for (Medication med : activeMeds) {
            if (!med.getIsActive()) continue;
            if (med.getFrequency() != null && med.getFrequency().equalsIgnoreCase("As needed")) continue;
            
            // Basic schedule logic: parse "time" field. E.g. "8:00 AM / 8:00 PM"
            String[] times = med.getTime().split("/");
            for (String timePart : times) {
                String timeStr = timePart.trim();
                if (timeStr.isEmpty() || timeStr.equalsIgnoreCase("When needed")) continue;
                
                // Check if already logged
                MedicationLog log = medicationLogRepository
                        .findByMedicationAndScheduledDateAndScheduledTime(med, today, timeStr)
                        .orElse(null);
                        
                String status = log != null ? log.getStatus().name() : "PENDING";
                Long logId = log != null ? log.getId() : (med.getId() * 1000 + timeStr.hashCode()); // Synthetic ID for UI mapping if pending
                
                schedule.add(DoseResponse.builder()
                        .id(logId)
                        .medicationId(med.getId())
                        .time(timeStr)
                        .name(med.getName())
                        .dose(med.getDose())
                        .member(med.getMember().getFirstName() + " " + med.getMember().getLastName())
                        .initials(getInitials(med.getMember().getFirstName(), med.getMember().getLastName()))
                        .tone(getTone(med.getMember().getRelationshipToOwner()))
                        .status(status)
                        .build());
            }
        }
        
        // Sort by time roughly (this is a simplified sort for string times, ideally parse to LocalTime)
        schedule.sort((a, b) -> a.getTime().compareTo(b.getTime()));
        
        return schedule;
    }

    @Transactional
    public void markDoseStatus(String email, Long medicationId, String time, MedicationLog.LogStatus status) {
        Account account = accountRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Account not found"));
                
        Medication med = medicationRepository.findById(medicationId)
                .orElseThrow(() -> new RuntimeException("Medication not found"));
                
        if (!med.getMember().getAccountId().equals(account.getId())) {
            throw new RuntimeException("Unauthorized");
        }
        
        LocalDate today = LocalDate.now();
        MedicationLog log = medicationLogRepository
                .findByMedicationAndScheduledDateAndScheduledTime(med, today, time)
                .orElse(MedicationLog.builder()
                        .medication(med)
                        .scheduledDate(today)
                        .scheduledTime(time)
                        .build());
                        
        // Deduct stock if marking as TAKEN for the first time
        if (status == MedicationLog.LogStatus.TAKEN && log.getStatus() != MedicationLog.LogStatus.TAKEN) {
            if (med.getCurrentStock() > 0) {
                med.setCurrentStock(med.getCurrentStock() - 1);
                medicationRepository.save(med);
            }
        }
        
        log.setStatus(status);
        medicationLogRepository.save(log);
    }

    @Transactional(readOnly = true)
    public List<Integer> get30DayAdherence(String email, Long medicationId) {
        Account account = accountRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Account not found"));
                
        Medication med = medicationRepository.findById(medicationId)
                .orElseThrow(() -> new RuntimeException("Medication not found"));
                
        if (!med.getMember().getAccountId().equals(account.getId())) {
            throw new RuntimeException("Unauthorized");
        }

        List<Integer> adherence = new ArrayList<>();
        LocalDate today = LocalDate.now();
        
        // Loop from 29 days ago up to today
        for (int i = 29; i >= 0; i--) {
            LocalDate date = today.minusDays(i);
            
            // Check if there's any log for this date that is TAKEN
            // (Assuming if they take ANY scheduled dose for that day, we mark the day as taken.
            // Or better: check if all logs are taken? Since we don't pre-generate logs, a missed dose
            // is just one that isn't logged as TAKEN. If they didn't log anything, it's 0.)
            // Let's just say if there's at least one TAKEN log for the day, it's 100.
            long takenCount = medicationLogRepository.findByMedicationAndScheduledDate(med, date)
                    .stream()
                    .filter(log -> log.getStatus() == MedicationLog.LogStatus.TAKEN)
                    .count();
            
            if (takenCount > 0) {
                adherence.add(100);
            } else {
                adherence.add(0);
            }
        }
        
        return adherence;
    }
}
