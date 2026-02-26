package com.jobportal.controller;

import com.jobportal.dto.ApplicationDTO;
import com.jobportal.security.UserPrincipal;
import com.jobportal.service.ApplicationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * Application Controller
 * Handles job/internship applications
 * Endpoints: /api/applications/*
 */
@RestController
@RequestMapping("/api/applications")
@RequiredArgsConstructor
public class ApplicationController {

    private final ApplicationService applicationService;

    /**
     * Submit application to vacancy (Student only)
     * POST /api/applications
     */
    @PostMapping
    @PreAuthorize("hasAnyRole('STUDENT', 'GRADUATE')")
    public ResponseEntity<ApplicationDTO> submitApplication(
            @Valid @RequestBody ApplicationDTO applicationDTO,
            @AuthenticationPrincipal UserPrincipal currentUser) {

        ApplicationDTO application = applicationService.submitApplication(applicationDTO, currentUser.getId());
        return ResponseEntity.ok(application);
    }

    /**
     * Get my applications (Student view)
     * GET /api/applications/my
     */
    @GetMapping("/my")
    @PreAuthorize("hasAnyRole('STUDENT', 'GRADUATE')")
    public ResponseEntity<List<ApplicationDTO>> getMyApplications(
            @AuthenticationPrincipal UserPrincipal currentUser) {

        List<ApplicationDTO> applications = applicationService.getMyApplications(currentUser.getId());
        return ResponseEntity.ok(applications);
    }

    /**
     * Get applications for a vacancy (Employer view)
     * GET /api/applications/vacancy/{vacancyId}
     */
    @GetMapping("/vacancy/{vacancyId}")
    @PreAuthorize("hasAnyRole('EMPLOYER', 'ADMIN')")
    public ResponseEntity<List<ApplicationDTO>> getVacancyApplications(
            @PathVariable Long vacancyId,
            @AuthenticationPrincipal UserPrincipal currentUser) {

        List<ApplicationDTO> applications = applicationService.getVacancyApplications(vacancyId, currentUser.getId());
        return ResponseEntity.ok(applications);
    }

    /**
     * Get application by ID
     * GET /api/applications/{id}
     */
    @GetMapping("/{id}")
    public ResponseEntity<ApplicationDTO> getApplicationById(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal currentUser) {

        ApplicationDTO application = applicationService.getApplicationById(id, currentUser.getId());
        return ResponseEntity.ok(application);
    }

    /**
     * Update application status (Employer only)
     * PUT /api/applications/{id}/status
     */
    @PutMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('EMPLOYER', 'ADMIN')")
    public ResponseEntity<ApplicationDTO> updateApplicationStatus(
            @PathVariable Long id,
            @RequestBody Map<String, Object> request,
            @AuthenticationPrincipal UserPrincipal currentUser) {

        String status = (String) request.get("status");
        String employerMessage = (String) request.get("employerMessage");
        String interviewTime = (String) request.get("interviewTime");

        ApplicationDTO application = applicationService.updateApplicationStatus(
                id, status, employerMessage, interviewTime, currentUser.getId());
        return ResponseEntity.ok(application);
    }

    /**
     * Cancel application (Student only)
     * DELETE /api/applications/{id}
     */
    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('STUDENT', 'GRADUATE')")
    public ResponseEntity<Void> cancelApplication(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal currentUser) {

        applicationService.cancelApplication(id, currentUser.getId());
        return ResponseEntity.ok().build();
    }
}
