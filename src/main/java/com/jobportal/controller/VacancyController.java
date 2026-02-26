package com.jobportal.controller;

import com.jobportal.dto.VacancyDTO;
import com.jobportal.security.UserPrincipal;
import com.jobportal.service.VacancyService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

/**
 * Vacancy Controller
 * Handles vacancy CRUD operations
 * Endpoints: /api/vacancies/*
 */
@RestController
@RequestMapping("/api/vacancies")
@RequiredArgsConstructor
public class VacancyController {

    private final VacancyService vacancyService;

    /**
     * Get all active vacancies (simple list)
     * GET /api/vacancies
     * Public endpoint
     */
    @GetMapping
    public ResponseEntity<?> getAllVacanciesSimple() {
        Pageable pageable = PageRequest.of(0, 100, Sort.by("createdAt").descending());
        Page<VacancyDTO> vacanciesPage = vacancyService.getAllActiveVacancies(pageable);
        return ResponseEntity.ok(vacanciesPage.getContent());
    }

    /**
     * Get all active vacancies with pagination
     * GET /api/vacancies/list
     * Public endpoint
     */
    @GetMapping("/list")
    public ResponseEntity<Page<VacancyDTO>> getAllVacancies(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "DESC") String sortDir) {

        Sort sort = sortDir.equalsIgnoreCase("ASC") ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);

        Page<VacancyDTO> vacancies = vacancyService.getAllActiveVacancies(pageable);
        return ResponseEntity.ok(vacancies);
    }

    /**
     * Get vacancy by ID
     * GET /api/vacancies/{id}
     * Public endpoint
     */
    @GetMapping("/{id}")
    public ResponseEntity<VacancyDTO> getVacancyById(@PathVariable Long id) {
        VacancyDTO vacancy = vacancyService.getVacancyById(id);
        return ResponseEntity.ok(vacancy);
    }

    /**
     * Search vacancies
     * GET /api/vacancies/search?keyword=java
     * Public endpoint
     */
    @GetMapping("/search")
    public ResponseEntity<Page<VacancyDTO>> searchVacancies(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String type,
            @RequestParam(required = false) String location,
            @RequestParam(required = false) java.math.BigDecimal minSalary,
            @RequestParam(required = false) java.math.BigDecimal maxSalary,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<VacancyDTO> vacancies = vacancyService.searchVacanciesByFilters(
                keyword, type, location, minSalary, maxSalary, pageable);
        return ResponseEntity.ok(vacancies);
    }

    /**
     * Create new vacancy (Employer only)
     * POST /api/vacancies
     */
    @PostMapping
    @PreAuthorize("hasAnyRole('EMPLOYER', 'ADMIN')")
    public ResponseEntity<VacancyDTO> createVacancy(
            @Valid @RequestBody VacancyDTO vacancyDTO,
            @AuthenticationPrincipal UserPrincipal currentUser) {

        VacancyDTO createdVacancy = vacancyService.createVacancy(vacancyDTO, currentUser.getId());
        return ResponseEntity.ok(createdVacancy);
    }

    /**
     * Update vacancy (Employer only)
     * PUT /api/vacancies/{id}
     */
    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('EMPLOYER', 'ADMIN')")
    public ResponseEntity<VacancyDTO> updateVacancy(
            @PathVariable Long id,
            @Valid @RequestBody VacancyDTO vacancyDTO,
            @AuthenticationPrincipal UserPrincipal currentUser) {

        VacancyDTO updatedVacancy = vacancyService.updateVacancy(id, vacancyDTO, currentUser.getId());
        return ResponseEntity.ok(updatedVacancy);
    }

    /**
     * Delete vacancy (soft delete - set isActive to false)
     * DELETE /api/vacancies/{id}
     */
    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('EMPLOYER', 'ADMIN')")
    public ResponseEntity<Map<String, String>> deleteVacancy(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal currentUser) {

        vacancyService.deleteVacancy(id, currentUser.getId());
        Map<String, String> response = new HashMap<>();
        response.put("message", "Vacancy deactivated successfully");
        return ResponseEntity.ok(response);
    }

    /**
     * Activate vacancy (Employer only)
     * POST /api/vacancies/{id}/activate
     */
    @PostMapping("/{id}/activate")
    @PreAuthorize("hasAnyRole('EMPLOYER', 'ADMIN')")
    public ResponseEntity<Map<String, String>> activateVacancy(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal currentUser) {

        vacancyService.reactivateVacancy(id, currentUser.getId());
        Map<String, String> response = new HashMap<>();
        response.put("message", "Vacancy activated successfully");
        return ResponseEntity.ok(response);
    }

    /**
     * Get employer's vacancies
     * GET /api/vacancies/my
     */
    @GetMapping("/my")
    @PreAuthorize("hasAnyRole('EMPLOYER', 'ADMIN')")
    public ResponseEntity<Page<VacancyDTO>> getMyVacancies(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @AuthenticationPrincipal UserPrincipal currentUser) {

        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<VacancyDTO> vacancies = vacancyService.getEmployerVacancies(currentUser.getId(), pageable);
        return ResponseEntity.ok(vacancies);
    }
}
