package com.medivault.app.service;

import com.medivault.app.dto.MedicalReportResponse;
import com.medivault.app.model.Account;
import com.medivault.app.model.FamilyMember;
import com.medivault.app.model.MedicalReport;
import com.medivault.app.repository.AccountRepository;
import com.medivault.app.repository.FamilyMemberRepository;
import com.medivault.app.repository.MedicalReportRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class MedicalReportService {

    private final MedicalReportRepository medicalReportRepository;
    private final FamilyMemberRepository familyMemberRepository;
    private final AccountRepository accountRepository;

    private static final String UPLOAD_DIR = "uploads/";

    private MedicalReportResponse toResponse(MedicalReport report) {
        String fullName = report.getMember().getFirstName() + " " + report.getMember().getLastName();
        
        // Format size like "1.2 MB" or "420 KB"
        long size = report.getFileSize() != null ? report.getFileSize() : 0;
        String sizeStr;
        if (size > 1024 * 1024) {
            sizeStr = String.format("%.1f MB", size / (1024.0 * 1024.0));
        } else {
            sizeStr = (size / 1024) + " KB";
        }
        
        // Format date like "Aug 04, 2026"
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("MMM dd, yyyy");
        String dateStr = report.getReportDate() != null ? report.getReportDate().format(formatter) : "";

        return MedicalReportResponse.builder()
                .id(report.getId())
                .title(report.getTitle())
                .type(report.getReportType())
                .member(fullName)
                .date(dateStr)
                .size(sizeStr)
                .filePath(report.getFilePath())
                .build();
    }

    @Transactional(readOnly = true)
    public List<MedicalReportResponse> getFamilyRecords(String email) {
        Account account = accountRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Account not found"));

        return medicalReportRepository.findByMemberAccountIdOrderByCreatedAtDesc(account.getId())
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public MedicalReportResponse uploadRecord(String email, Long memberId, String type, MultipartFile file) throws IOException {
        Account account = accountRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Account not found"));

        FamilyMember member = familyMemberRepository.findById(memberId)
                .orElseThrow(() -> new RuntimeException("Family member not found"));

        if (!member.getAccountId().equals(account.getId())) {
            throw new RuntimeException("Unauthorized");
        }

        // Save file locally
        File uploadDir = new File(UPLOAD_DIR);
        if (!uploadDir.exists()) {
            uploadDir.mkdirs();
        }
        
        String fileName = System.currentTimeMillis() + "_" + file.getOriginalFilename();
        Path filePath = Paths.get(UPLOAD_DIR + fileName);
        Files.copy(file.getInputStream(), filePath);

        MedicalReport report = MedicalReport.builder()
                .member(member)
                .title(file.getOriginalFilename())
                .reportType(type)
                .filePath(filePath.toString())
                .fileSize(file.getSize())
                .build();

        medicalReportRepository.save(report);
        return toResponse(report);
    }
}
