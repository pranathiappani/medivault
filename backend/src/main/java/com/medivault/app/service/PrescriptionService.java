package com.medivault.app.service;

import com.medivault.app.dto.PrescriptionItemRequest;
import com.medivault.app.dto.PrescriptionItemResponse;
import com.medivault.app.dto.PrescriptionResponse;
import com.medivault.app.model.*;
import com.medivault.app.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PrescriptionService {

    private final PrescriptionRepository prescriptionRepository;
    private final PrescriptionItemRepository prescriptionItemRepository;
    private final AppointmentRepository appointmentRepository;
    private final AccountRepository accountRepository;
    private final FamilyMemberRepository familyMemberRepository;
    private final MedicationRepository medicationRepository;
    private final MedicalReportRepository medicalReportRepository;

    private static final String UPLOAD_DIR = "uploads/prescriptions/";

    private PrescriptionItemResponse toItemResponse(PrescriptionItem item) {
        return PrescriptionItemResponse.builder()
                .id(item.getId())
                .prescriptionId(item.getPrescription().getId())
                .medicationName(item.getMedicationName())
                .dosage(item.getDosage())
                .durationDays(item.getDurationDays())
                .status(item.getStatus())
                .build();
    }

    private PrescriptionResponse toResponse(Prescription p) {
        String fullName = p.getMember().getFirstName() + " " + p.getMember().getLastName();
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("MMM dd, yyyy");
        String dateStr = p.getIssueDate() != null ? p.getIssueDate().format(formatter) : "";

        List<PrescriptionItem> items = prescriptionItemRepository.findByPrescriptionMemberAccountId(p.getMember().getAccountId())
                .stream().filter(i -> i.getPrescription().getId().equals(p.getId())).collect(Collectors.toList());

        return PrescriptionResponse.builder()
                .id(p.getId())
                .appointmentId(p.getAppointment() != null ? p.getAppointment().getId() : null)
                .member(fullName)
                .issueDate(dateStr)
                .filePath(p.getFilePath())
                .items(items.stream().map(this::toItemResponse).collect(Collectors.toList()))
                .build();
    }

    @Transactional
    public PrescriptionResponse uploadPrescription(String email, Long appointmentId, MultipartFile file) throws IOException {
        Account account = accountRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Account not found"));

        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new RuntimeException("Appointment not found"));

        if (!appointment.getMember().getAccountId().equals(account.getId())) {
            throw new RuntimeException("Unauthorized");
        }

        // Mark appointment as completed
        appointment.setStatus(Appointment.Status.COMPLETED);
        appointmentRepository.save(appointment);

        // Save file locally
        File uploadDir = new File(UPLOAD_DIR);
        if (!uploadDir.exists()) {
            uploadDir.mkdirs();
        }
        
        String fileName = System.currentTimeMillis() + "_" + file.getOriginalFilename();
        Path filePath = Paths.get(UPLOAD_DIR + fileName);
        Files.copy(file.getInputStream(), filePath);

        Prescription p = Prescription.builder()
                .member(appointment.getMember())
                .appointment(appointment)
                .filePath(filePath.toString())
                .issueDate(LocalDateTime.now())
                .build();

        prescriptionRepository.save(p);

        // --- NEW LOGIC: Also save this to Clinical Records (MedicalReport) ---
        MedicalReport mr = MedicalReport.builder()
                .member(appointment.getMember())
                .title("Prescription from " + appointment.getDoctorName())
                .reportType("Prescription")
                .filePath(filePath.toString())
                .fileSize(file.getSize())
                .reportDate(LocalDateTime.now())
                .build();
        medicalReportRepository.save(mr);

        return toResponse(p);
    }

    @Transactional
    public PrescriptionItemResponse addPrescriptionItem(String email, Long prescriptionId, PrescriptionItemRequest request) {
        Account account = accountRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Account not found"));

        Prescription p = prescriptionRepository.findById(prescriptionId)
                .orElseThrow(() -> new RuntimeException("Prescription not found"));

        if (!p.getMember().getAccountId().equals(account.getId())) {
            throw new RuntimeException("Unauthorized");
        }

        PrescriptionItem item = PrescriptionItem.builder()
                .prescription(p)
                .medicationName(request.getMedicationName())
                .dosage(request.getDosage())
                .durationDays(request.getDurationDays())
                .status("PENDING_SETUP")
                .build();

        prescriptionItemRepository.save(item);
        return toItemResponse(item);
    }

    @Transactional(readOnly = true)
    public List<PrescriptionItemResponse> getPendingItems(String email) {
        Account account = accountRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Account not found"));

        return prescriptionItemRepository.findByPrescriptionMemberAccountIdAndStatus(account.getId(), "PENDING_SETUP")
                .stream()
                .map(this::toItemResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public void setupMedication(String email, Long itemId, com.medivault.app.dto.MedicationRequest req) {
        Account account = accountRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Account not found"));

        PrescriptionItem item = prescriptionItemRepository.findById(itemId)
                .orElseThrow(() -> new RuntimeException("Item not found"));

        if (!item.getPrescription().getMember().getAccountId().equals(account.getId())) {
            throw new RuntimeException("Unauthorized");
        }

        // Create Medication (Inventory + Schedule)
        Medication med = Medication.builder()
                .member(item.getPrescription().getMember())
                .name(req.getName())
                .dose(req.getDose())
                .currentStock(req.getCurrentStock())
                .refillThreshold(req.getRefillThreshold())
                .frequency(req.getFrequency())
                .time(req.getTime())
                .isActive(true)
                .build();

        medicationRepository.save(med);

        // Mark item as setup
        item.setStatus("ADDED_TO_INVENTORY");
        prescriptionItemRepository.save(item);
    }
}
