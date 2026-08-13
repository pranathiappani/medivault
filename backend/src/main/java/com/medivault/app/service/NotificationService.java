package com.medivault.app.service;

import com.medivault.app.model.Medication;
import com.medivault.app.repository.MedicationRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class NotificationService {

    private final MedicationRepository medicationRepository;

    // Run every minute
    @Scheduled(fixedRate = 60000)
    public void checkMedicationSchedules() {
        // In a real production system, this would check the current UTC time against
        // the medication schedule time (adjusted for the user's timezone) and push an SNS notification.
        // For this phase, we mock the trigger if the hour matches.
        
        LocalTime now = LocalTime.now();
        String currentHour = now.format(DateTimeFormatter.ofPattern("HH"));

        List<Medication> activeMeds = medicationRepository.findAll().stream()
                .filter(Medication::getIsActive)
                .toList();

        for (Medication med : activeMeds) {
            if (med.getTime() != null && med.getTime().startsWith(currentHour)) {
                log.info("🔔 [NOTIFICATION TRIGGERED] Time to take: {} ({}). Member: {}", 
                        med.getName(), med.getDose(), med.getMember().getFirstName());
            }
        }
    }
}
