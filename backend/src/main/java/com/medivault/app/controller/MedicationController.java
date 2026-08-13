package com.medivault.app.controller;

import com.medivault.app.dto.DoseResponse;
import com.medivault.app.dto.MedicationRequest;
import com.medivault.app.dto.MedicationResponse;
import com.medivault.app.dto.RefillRequest;
import com.medivault.app.model.MedicationLog;
import com.medivault.app.service.MedicationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/medications")
@RequiredArgsConstructor
public class MedicationController {

    private final MedicationService medicationService;

    @GetMapping
    public ResponseEntity<List<MedicationResponse>> getFamilyMedications(Authentication authentication) {
        return ResponseEntity.ok(medicationService.getFamilyMedications(authentication.getName()));
    }

    @PostMapping
    public ResponseEntity<MedicationResponse> addMedication(Authentication authentication, @RequestBody MedicationRequest request) {
        return ResponseEntity.ok(medicationService.addMedication(authentication.getName(), request));
    }

    @PostMapping("/{id}/refill")
    public ResponseEntity<MedicationResponse> logRefill(Authentication authentication, @PathVariable Long id, @RequestBody RefillRequest request) {
        int amount = (request.getAmount() != null && request.getAmount() > 0) ? request.getAmount() : 30;
        return ResponseEntity.ok(medicationService.logRefill(authentication.getName(), id, amount));
    }

    @GetMapping("/schedule")
    public ResponseEntity<List<DoseResponse>> getTodaySchedule(Authentication authentication) {
        return ResponseEntity.ok(medicationService.getTodaySchedule(authentication.getName()));
    }

    @GetMapping("/{id}/adherence")
    public ResponseEntity<List<Integer>> get30DayAdherence(Authentication authentication, @PathVariable Long id) {
        return ResponseEntity.ok(medicationService.get30DayAdherence(authentication.getName(), id));
    }

    @PostMapping("/logs/{id}")
    public ResponseEntity<Void> markDoseStatus(Authentication authentication, 
                                             @PathVariable Long id, 
                                             @RequestParam String time, 
                                             @RequestParam String status) {
        MedicationLog.LogStatus logStatus = MedicationLog.LogStatus.valueOf(status.toUpperCase());
        medicationService.markDoseStatus(authentication.getName(), id, time, logStatus);
        return ResponseEntity.ok().build();
    }
}
