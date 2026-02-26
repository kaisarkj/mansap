package com.jobportal.controller;

import com.jobportal.model.User;
import com.jobportal.model.Vacancy;
import com.jobportal.service.AdminService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final AdminService adminService;

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getSystemStats() {
        return ResponseEntity.ok(adminService.getSystemStats());
    }

    @GetMapping("/users")
    public ResponseEntity<List<User>> getAllUsers() {
        return ResponseEntity.ok(adminService.getAllUsers());
    }

    @PutMapping("/users/{id}/toggle-ban")
    public ResponseEntity<Void> toggleUserBan(@PathVariable Long id) {
        adminService.toggleUserBan(id);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/vacancies")
    public ResponseEntity<List<Vacancy>> getAllVacancies() {
        return ResponseEntity.ok(adminService.getAllVacancies());
    }

    @DeleteMapping("/vacancies/{id}")
    public ResponseEntity<Void> deleteVacancy(@PathVariable Long id) {
        adminService.deleteVacancy(id);
        return ResponseEntity.ok().build();
    }

    @PutMapping("/vacancies/{id}/approve")
    public ResponseEntity<Void> approveVacancy(@PathVariable Long id) {
        adminService.approveVacancy(id);
        return ResponseEntity.ok().build();
    }

    @PutMapping("/vacancies/{id}/reject")
    public ResponseEntity<Void> rejectVacancy(@PathVariable Long id) {
        adminService.rejectVacancy(id);
        return ResponseEntity.ok().build();
    }
}
