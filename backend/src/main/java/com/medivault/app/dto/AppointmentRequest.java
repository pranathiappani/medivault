package com.medivault.app.dto;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class AppointmentRequest {
    private Long memberId;
    private String doctorName;
    private String specialty;
    private LocalDateTime appointmentTimestamp;
    private String reason;
    private String location;
}
