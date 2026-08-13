package com.medivault.app.controller;

import com.medivault.app.dto.AppointmentRequest;
import com.medivault.app.dto.AppointmentResponse;
import com.medivault.app.service.AppointmentService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/appointments")
@RequiredArgsConstructor
public class AppointmentController {

    private final AppointmentService appointmentService;

    @GetMapping
    public ResponseEntity<List<AppointmentResponse>> getFamilyAppointments(Authentication authentication) {
        return ResponseEntity.ok(appointmentService.getFamilyAppointments(authentication.getName()));
    }

    @PostMapping
    public ResponseEntity<AppointmentResponse> addAppointment(Authentication authentication, @RequestBody AppointmentRequest request) {
        return ResponseEntity.ok(appointmentService.addAppointment(authentication.getName(), request));
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<AppointmentResponse> updateStatus(Authentication authentication, 
                                                           @PathVariable Long id, 
                                                           @RequestParam String status) {
        return ResponseEntity.ok(appointmentService.updateStatus(authentication.getName(), id, status));
    }
}
