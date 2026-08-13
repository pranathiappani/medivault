package com.medivault.app.dto;

import lombok.Builder;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Builder
public class AppointmentResponse {
    private Long id;
    private String member;
    private String initials;
    private String tone;
    private String doctorName;
    private String specialty;
    private LocalDateTime appointmentTimestamp;
    private String reason;
    private String status;
    private String location;
}
