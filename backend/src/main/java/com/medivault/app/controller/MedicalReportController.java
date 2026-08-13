package com.medivault.app.controller;

import com.medivault.app.dto.MedicalReportResponse;
import com.medivault.app.service.MedicalReportService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/api/v1/records")
@RequiredArgsConstructor
public class MedicalReportController {

    private final MedicalReportService medicalReportService;

    @GetMapping
    public ResponseEntity<List<MedicalReportResponse>> getFamilyRecords(Authentication authentication) {
        return ResponseEntity.ok(medicalReportService.getFamilyRecords(authentication.getName()));
    }

    @PostMapping("/upload")
    public ResponseEntity<MedicalReportResponse> uploadRecord(Authentication authentication, 
                                                             @RequestParam("memberId") Long memberId,
                                                             @RequestParam("type") String type,
                                                             @RequestParam("file") MultipartFile file) throws IOException {
        return ResponseEntity.ok(medicalReportService.uploadRecord(authentication.getName(), memberId, type, file));
    }
}
