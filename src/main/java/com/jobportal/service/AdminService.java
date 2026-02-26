package com.jobportal.service;

import com.jobportal.model.User;
import com.jobportal.model.Vacancy;
import com.jobportal.repository.ApplicationRepository;
import com.jobportal.repository.UserRepository;
import com.jobportal.repository.VacancyRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final UserRepository userRepository;
    private final VacancyRepository vacancyRepository;
    private final ApplicationRepository applicationRepository;

    public Map<String, Object> getSystemStats() {
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalUsers", userRepository.count());
        stats.put("totalStudents", userRepository.countByRole(User.UserRole.STUDENT));
        stats.put("totalEmployers", userRepository.countByRole(User.UserRole.EMPLOYER));
        stats.put("totalVacancies", vacancyRepository.count());
        stats.put("activeVacancies", vacancyRepository.countByIsActiveTrue());
        stats.put("totalApplications", applicationRepository.count());
        return stats;
    }

    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    @Transactional
    public void toggleUserBan(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        // Assuming isActive false means banned/inactive
        user.setIsActive(!user.getIsActive());
        userRepository.save(user);
    }

    public List<Vacancy> getAllVacancies() {
        return vacancyRepository.findAll();
    }

    @Transactional
    public void deleteVacancy(Long vacancyId) {
        if (!vacancyRepository.existsById(vacancyId)) {
            throw new RuntimeException("Vacancy not found");
        }
        // Delete all applications for this vacancy first
        applicationRepository.deleteByVacancyId(vacancyId);

        vacancyRepository.deleteById(vacancyId);
    }

    @Transactional
    public void approveVacancy(Long vacancyId) {
        Vacancy vacancy = vacancyRepository.findById(vacancyId)
                .orElseThrow(() -> new RuntimeException("Vacancy not found"));
        vacancy.setStatus(Vacancy.VacancyStatus.APPROVED);
        vacancyRepository.save(vacancy);
    }

    @Transactional
    public void rejectVacancy(Long vacancyId) {
        Vacancy vacancy = vacancyRepository.findById(vacancyId)
                .orElseThrow(() -> new RuntimeException("Vacancy not found"));
        vacancy.setStatus(Vacancy.VacancyStatus.REJECTED);
        vacancyRepository.save(vacancy);
    }
}
