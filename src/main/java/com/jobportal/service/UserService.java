package com.jobportal.service;

import com.jobportal.exception.ResourceNotFoundException;
import com.jobportal.model.EmployerProfile;
import com.jobportal.model.StudentProfile;
import com.jobportal.model.User;
import com.jobportal.repository.EmployerProfileRepository;
import com.jobportal.repository.StudentProfileRepository;
import com.jobportal.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final StudentProfileRepository studentProfileRepository;
    private final EmployerProfileRepository employerProfileRepository;
    private final PasswordEncoder passwordEncoder;

    public User getUserById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));
    }

    public Map<String, Object> getUserProfile(Long userId) {
        User user = getUserById(userId);
        Map<String, Object> profile = new HashMap<>();
        profile.put("id", user.getId());
        profile.put("email", user.getEmail());
        profile.put("firstName", user.getFirstName());
        profile.put("lastName", user.getLastName());
        profile.put("phone", user.getPhone());
        profile.put("avatarUrl", user.getAvatarUrl());
        profile.put("role", user.getRole().name());
        profile.put("languagePreference", user.getLanguagePreference());
        profile.put("isActive", user.getIsActive());
        profile.put("createdAt", user.getCreatedAt());

        // Add role-specific profile
        if (user.getRole() == User.UserRole.STUDENT || user.getRole() == User.UserRole.GRADUATE) {
            studentProfileRepository.findByUserId(userId).ifPresent(studentProfile -> {
                Map<String, Object> studentData = new HashMap<>();
                studentData.put("university", studentProfile.getUniversity());
                studentData.put("faculty", studentProfile.getFaculty());
                studentData.put("specialization", studentProfile.getSpecialization());
                studentData.put("course", studentProfile.getCourse());
                studentData.put("graduationYear", studentProfile.getGraduationYear());
                studentData.put("gpa", studentProfile.getGpa());
                studentData.put("skills", studentProfile.getSkills());
                studentData.put("bio", studentProfile.getBio());
                studentData.put("cvFileUrl", studentProfile.getCvFileUrl());
                studentData.put("linkedinUrl", studentProfile.getLinkedinUrl());
                studentData.put("githubUrl", studentProfile.getGithubUrl());
                studentData.put("portfolioUrl", studentProfile.getPortfolioUrl());
                profile.put("studentProfile", studentData);
            });
        } else if (user.getRole() == User.UserRole.EMPLOYER) {
            employerProfileRepository.findByUserId(userId).ifPresent(employerProfile -> {
                Map<String, Object> employerData = new HashMap<>();
                employerData.put("companyName", employerProfile.getCompanyName());
                employerData.put("companyDescription", employerProfile.getCompanyDescription());
                employerData.put("industry", employerProfile.getIndustry());
                employerData.put("companySize", employerProfile.getCompanySize());
                employerData.put("website", employerProfile.getWebsite());
                employerData.put("address", employerProfile.getAddress());
                employerData.put("phoneNumber", employerProfile.getPhoneNumber());
                employerData.put("logoUrl", employerProfile.getLogoUrl());
                employerData.put("isVerified", employerProfile.getIsVerified());
                profile.put("employerProfile", employerData);
            });
        }

        return profile;
    }

    @Transactional
    public User updateUserProfile(Long userId, Map<String, Object> updates) {
        User user = getUserById(userId);

        if (updates.containsKey("firstName")) {
            user.setFirstName((String) updates.get("firstName"));
        }
        if (updates.containsKey("lastName")) {
            user.setLastName((String) updates.get("lastName"));
        }
        if (updates.containsKey("phone")) {
            user.setPhone((String) updates.get("phone"));
        }
        if (updates.containsKey("email")) {
            user.setEmail((String) updates.get("email"));
        }
        if (updates.containsKey("avatarUrl")) {
            user.setAvatarUrl((String) updates.get("avatarUrl"));
        }
        if (updates.containsKey("password")) {
            String newPassword = (String) updates.get("password");
            user.setPasswordHash(passwordEncoder.encode(newPassword));
        }

        return userRepository.save(user);
    }

    @Transactional
    public void changePassword(Long userId, String oldPassword, String newPassword) {
        User user = getUserById(userId);

        if (!passwordEncoder.matches(oldPassword, user.getPasswordHash())) {
            throw new RuntimeException("Old password is incorrect");
        }

        user.setPasswordHash(passwordEncoder.encode(newPassword));
        userRepository.save(user);
    }

    @Transactional
    public void changeLanguage(Long userId, String language) {
        User user = getUserById(userId);
        user.setLanguagePreference(language);
        userRepository.save(user);
    }

    @Transactional
    public StudentProfile updateStudentProfile(Long userId, StudentProfile profileData) {
        StudentProfile profile = studentProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Student profile not found"));

        profile.setUniversity(profileData.getUniversity());
        profile.setFaculty(profileData.getFaculty());
        profile.setSpecialization(profileData.getSpecialization());
        profile.setCourse(profileData.getCourse());
        profile.setGraduationYear(profileData.getGraduationYear());
        profile.setGpa(profileData.getGpa());
        profile.setSkills(profileData.getSkills());
        profile.setBio(profileData.getBio());
        if (profileData.getCvFileUrl() != null)
            profile.setCvFileUrl(profileData.getCvFileUrl());
        profile.setLinkedinUrl(profileData.getLinkedinUrl());
        profile.setGithubUrl(profileData.getGithubUrl());
        if (profileData.getPortfolioUrl() != null)
            profile.setPortfolioUrl(profileData.getPortfolioUrl());

        return studentProfileRepository.save(profile);
    }

    @Transactional
    public EmployerProfile updateEmployerProfile(Long userId, EmployerProfile profileData) {
        EmployerProfile profile = employerProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Employer profile not found"));

        profile.setCompanyName(profileData.getCompanyName());
        profile.setCompanyDescription(profileData.getCompanyDescription());
        profile.setIndustry(profileData.getIndustry());
        profile.setCompanySize(profileData.getCompanySize());
        profile.setWebsite(profileData.getWebsite());
        profile.setAddress(profileData.getAddress());
        profile.setPhoneNumber(profileData.getPhoneNumber());
        if (profileData.getLogoUrl() != null)
            profile.setLogoUrl(profileData.getLogoUrl());

        return employerProfileRepository.save(profile);
    }

    public Map<String, Object> getEmployerProfileById(Long employerId) {
        EmployerProfile employerProfile = employerProfileRepository.findById(employerId)
                .orElseThrow(() -> new ResourceNotFoundException("Employer profile not found"));

        Map<String, Object> profile = new HashMap<>();
        profile.put("id", employerProfile.getId());
        profile.put("companyName", employerProfile.getCompanyName());
        profile.put("companyDescription", employerProfile.getCompanyDescription());
        profile.put("industry", employerProfile.getIndustry());
        profile.put("companySize", employerProfile.getCompanySize());
        profile.put("website", employerProfile.getWebsite());
        profile.put("address", employerProfile.getAddress());
        profile.put("phoneNumber", employerProfile.getPhoneNumber());
        profile.put("logoUrl", employerProfile.getLogoUrl());
        profile.put("isVerified", employerProfile.getIsVerified());

        return profile;
    }

    public Map<String, Object> getStudentProfileById(Long userId) {
        StudentProfile studentProfile = studentProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Student profile not found"));

        User user = studentProfile.getUser();

        Map<String, Object> profile = new HashMap<>();
        profile.put("id", studentProfile.getId());
        profile.put("firstName", user.getFirstName());
        profile.put("lastName", user.getLastName());
        profile.put("email", user.getEmail());
        profile.put("phone", user.getPhone());
        profile.put("avatarUrl", user.getAvatarUrl());
        profile.put("university", studentProfile.getUniversity());
        profile.put("faculty", studentProfile.getFaculty());
        profile.put("specialization", studentProfile.getSpecialization());
        profile.put("course", studentProfile.getCourse());
        profile.put("graduationYear", studentProfile.getGraduationYear());
        profile.put("gpa", studentProfile.getGpa());
        profile.put("skills", studentProfile.getSkills());
        profile.put("bio", studentProfile.getBio());
        profile.put("cvFileUrl", studentProfile.getCvFileUrl());
        profile.put("linkedinUrl", studentProfile.getLinkedinUrl());
        profile.put("githubUrl", studentProfile.getGithubUrl());
        profile.put("portfolioUrl", studentProfile.getPortfolioUrl());
        profile.put("role", user.getRole().name());

        return profile;
    }
}
