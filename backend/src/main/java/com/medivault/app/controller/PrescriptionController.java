package com.medivault.app.controller;

import com.medivault.app.dto.MedicationRequest;
import com.medivault.app.dto.PrescriptionItemRequest;
import com.medivault.app.dto.PrescriptionItemResponse;
import com.medivault.app.dto.PrescriptionResponse;
import com.medivault.app.service.PrescriptionService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/api/v1/prescriptions")
@RequiredArgsConstructor
public class PrescriptionController {

    private final PrescriptionService prescriptionService;

    @PostMapping("/upload")
    public ResponseEntity<PrescriptionResponse> uploadPrescription(Authentication authentication,
                                                                  @RequestParam("appointmentId") Long appointmentId,
                                                                  @RequestParam("file") MultipartFile file) throws IOException {
        return ResponseEntity.ok(prescriptionService.uploadPrescription(authentication.getName(), appointmentId, file));
    }

    @PostMapping("/{id}/items")
    public ResponseEntity<PrescriptionItemResponse> addItem(Authentication authentication,
                                                           @PathVariable Long id,
                                                           @RequestBody PrescriptionItemRequest request) {
        return ResponseEntity.ok(prescriptionService.addPrescriptionItem(authentication.getName(), id, request));
    }

    @GetMapping("/pending")
    public ResponseEntity<List<PrescriptionItemResponse>> getPendingItems(Authentication authentication) {
        return ResponseEntity.ok(prescriptionService.getPendingItems(authentication.getName()));
    }

    @PostMapping("/items/{itemId}/setup")
    public ResponseEntity<Void> setupMedication(Authentication authentication,
                                               @PathVariable Long itemId,
                                               @RequestBody MedicationRequest request) {
        prescriptionService.setupMedication(authentication.getName(), itemId, request);
        return ResponseEntity.ok().build();
    }
}
