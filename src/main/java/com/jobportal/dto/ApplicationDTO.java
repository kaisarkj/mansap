package com.jobportal.dto;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ApplicationDTO {

    private Long id;

    @NotNull(message = "Vacancy ID is required")
    private Long vacancyId;

    private Long studentId;
    private String studentName;
    private String studentEmail;
    private String studentPhone;

    private Long employerId;
    private String coverLetter;
    private String status; // PENDING, REVIEWED, ACCEPTED, REJECTED
    private LocalDateTime appliedAt;
    private LocalDateTime reviewedAt;

    private String employerMessage;
    private LocalDateTime interviewTime;

    // Vacancy details for student view
    private String vacancyTitle;
    private String companyName;
}
