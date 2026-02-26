package com.jobportal.controller;

import com.jobportal.model.EmployerProfile;
import com.jobportal.model.StudentProfile;
import com.jobportal.model.User;
import com.jobportal.security.UserPrincipal;
import com.jobportal.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

/**
 * User Controller
 * Handles user profile operations
 * Endpoints: /api/users/*
 */
@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    /**
     * Get current user profile
     * GET /api/users/profile
     */
    @GetMapping("/profile")
    public ResponseEntity<Map<String, Object>> getProfile(
            @AuthenticationPrincipal UserPrincipal currentUser) {

        Map<String, Object> profile = userService.getUserProfile(currentUser.getId());
        return ResponseEntity.ok(profile);
    }

    /**
     * Update user profile
     * PUT /api/users/profile
     */
    @PutMapping("/profile")
    public ResponseEntity<User> updateProfile(
            @RequestBody Map<String, Object> updates,
            @AuthenticationPrincipal UserPrincipal currentUser) {

        User user = userService.updateUserProfile(currentUser.getId(), updates);
        return ResponseEntity.ok(user);
    }

    /**
     * Change password
     * PUT /api/users/password
     */
    @PutMapping("/password")
    public ResponseEntity<Map<String, String>> changePassword(
            @RequestBody Map<String, String> request,
            @AuthenticationPrincipal UserPrincipal currentUser) {

        String oldPassword = request.get("oldPassword");
        String newPassword = request.get("newPassword");

        userService.changePassword(currentUser.getId(), oldPassword, newPassword);

        Map<String, String> response = new HashMap<>();
        response.put("message", "Password changed successfully");
        return ResponseEntity.ok(response);
    }

    /**
     * Change language preference
     * PUT /api/users/language
     */
    @PutMapping("/language")
    public ResponseEntity<Map<String, String>> changeLanguage(
            @RequestBody Map<String, String> request,
            @AuthenticationPrincipal UserPrincipal currentUser) {

        String language = request.get("language");
        userService.changeLanguage(currentUser.getId(), language);

        Map<String, String> response = new HashMap<>();
        response.put("message", "Language changed to " + language);
        return ResponseEntity.ok(response);
    }

    /**
     * Update student profile
     * PUT /api/users/student-profile
     */
    @PutMapping("/student-profile")
    public ResponseEntity<StudentProfile> updateStudentProfile(
            @RequestBody StudentProfile profileData,
            @AuthenticationPrincipal UserPrincipal currentUser) {

        StudentProfile profile = userService.updateStudentProfile(currentUser.getId(), profileData);
        return ResponseEntity.ok(profile);
    }

    /**
     * Update employer profile
     * PUT /api/users/employer-profile
     */
    @PutMapping("/employer-profile")
    public ResponseEntity<EmployerProfile> updateEmployerProfile(
            @RequestBody EmployerProfile profileData,
            @AuthenticationPrincipal UserPrincipal currentUser) {

        EmployerProfile profile = userService.updateEmployerProfile(currentUser.getId(), profileData);
        return ResponseEntity.ok(profile);
    }

    /**
     * Get employer profile by ID (Public endpoint)
     * GET /api/users/employer/{id}
     * Used for displaying company information on vacancy pages
     */
    @GetMapping("/employer/{id}")
    public ResponseEntity<Map<String, Object>> getEmployerProfile(@PathVariable Long id) {
        Map<String, Object> profile = userService.getEmployerProfileById(id);
        return ResponseEntity.ok(profile);
    }

    /**
     * Get student profile by ID (Public endpoint for employers)
     * GET /api/users/student/{id}
     * Used for displaying student information when reviewing applications
     */
    @GetMapping("/student/{id}")
    public ResponseEntity<Map<String, Object>> getStudentProfile(@PathVariable Long id) {
        Map<String, Object> profile = userService.getStudentProfileById(id);
        return ResponseEntity.ok(profile);
    }
}
