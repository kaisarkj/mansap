package com.jobportal.service;

import com.jobportal.dto.ApplicationDTO;
import com.jobportal.exception.ResourceNotFoundException;
import com.jobportal.model.Application;
import com.jobportal.model.StudentProfile;
import com.jobportal.model.Vacancy;
import com.jobportal.repository.ApplicationRepository;
import com.jobportal.repository.StudentProfileRepository;
import com.jobportal.repository.VacancyRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ApplicationService {

    private final ApplicationRepository applicationRepository;
    private final VacancyRepository vacancyRepository;
    private final StudentProfileRepository studentProfileRepository;

    @Transactional
    public ApplicationDTO submitApplication(ApplicationDTO applicationDTO, Long userId) {
        // Get student profile
        StudentProfile student = studentProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Student profile not found"));

        // Check if already applied
        if (applicationRepository.existsByVacancyIdAndStudentId(
                applicationDTO.getVacancyId(), student.getId())) {
            throw new RuntimeException("You have already applied to this vacancy");
        }

        // Get vacancy
        Vacancy vacancy = vacancyRepository.findById(applicationDTO.getVacancyId())
                .orElseThrow(() -> new ResourceNotFoundException("Vacancy not found"));

        if (!vacancy.getIsActive()) {
            throw new RuntimeException("This vacancy is no longer active");
        }

        // Create application
        Application application = new Application();
        application.setVacancy(vacancy);
        application.setStudent(student);
        application.setCoverLetter(applicationDTO.getCoverLetter());
        application.setStatus(Application.ApplicationStatus.PENDING);

        Application savedApplication = applicationRepository.save(application);
        return convertToDTO(savedApplication);
    }

    public List<ApplicationDTO> getMyApplications(Long userId) {
        StudentProfile student = studentProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Student profile not found"));

        return applicationRepository.findByStudentIdOrderByAppliedAtDesc(student.getId())
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public List<ApplicationDTO> getVacancyApplications(Long vacancyId, Long userId) {
        Vacancy vacancy = vacancyRepository.findById(vacancyId)
                .orElseThrow(() -> new ResourceNotFoundException("Vacancy not found"));

        // Check if the user owns this vacancy
        if (!vacancy.getEmployer().getUser().getId().equals(userId)) {
            throw new RuntimeException("You don't have permission to view these applications");
        }

        return applicationRepository.findByVacancyIdOrderByAppliedAtDesc(vacancyId)
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public ApplicationDTO updateApplicationStatus(Long applicationId, String status,
            String employerMessage, String interviewTime, Long userId) {
        Application application = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found"));

        // Check if the user owns the vacancy
        if (!application.getVacancy().getEmployer().getUser().getId().equals(userId)) {
            throw new RuntimeException("You don't have permission to update this application");
        }

        application.setStatus(Application.ApplicationStatus.valueOf(status.toUpperCase()));
        application.setReviewedAt(LocalDateTime.now());
        application.setEmployerMessage(employerMessage);

        // Set interview time only if status is ACCEPTED and time is provided
        if (application.getStatus() == Application.ApplicationStatus.ACCEPTED &&
                interviewTime != null && !interviewTime.isEmpty()) {
            application.setInterviewTime(LocalDateTime.parse(interviewTime));
        } else if (application.getStatus() != Application.ApplicationStatus.ACCEPTED) {
            // Clear interview time for all other statuses (REJECTED, etc.)
            application.setInterviewTime(null);
        }

        Application updatedApplication = applicationRepository.save(application);
        return convertToDTO(updatedApplication);
    }

    public ApplicationDTO getApplicationById(Long id, Long userId) {
        Application application = applicationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found"));

        // Check if user has access (student who applied or employer who owns vacancy)
        boolean isStudent = application.getStudent().getUser().getId().equals(userId);
        boolean isEmployer = application.getVacancy().getEmployer().getUser().getId().equals(userId);

        if (!isStudent && !isEmployer) {
            throw new RuntimeException("You don't have permission to view this application");
        }

        return convertToDTO(application);
    }

    @Transactional
    public void cancelApplication(Long applicationId, Long userId) {
        Application application = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found"));

        // Check if the user owns this application
        if (!application.getStudent().getUser().getId().equals(userId)) {
            throw new RuntimeException("You don't have permission to cancel this application");
        }

        // Only allow canceling PENDING applications
        if (application.getStatus() != Application.ApplicationStatus.PENDING) {
            throw new RuntimeException("Only pending applications can be canceled");
        }

        applicationRepository.delete(application);
    }

    private ApplicationDTO convertToDTO(Application application) {
        ApplicationDTO dto = new ApplicationDTO();
        dto.setId(application.getId());
        dto.setVacancyId(application.getVacancy().getId());
        dto.setStudentId(application.getStudent().getUser().getId());
        dto.setStudentName(application.getStudent().getUser().getFirstName() + " " +
                application.getStudent().getUser().getLastName());
        dto.setStudentEmail(application.getStudent().getUser().getEmail());
        dto.setStudentPhone(application.getStudent().getUser().getPhone());
        dto.setCoverLetter(application.getCoverLetter());
        dto.setStatus(application.getStatus().name());
        dto.setAppliedAt(application.getAppliedAt());
        dto.setReviewedAt(application.getReviewedAt());
        dto.setEmployerMessage(application.getEmployerMessage());
        dto.setInterviewTime(application.getInterviewTime());
        dto.setVacancyTitle(application.getVacancy().getTitleRu());
        dto.setEmployerId(application.getVacancy().getEmployer().getId());
        dto.setCompanyName(application.getVacancy().getEmployer().getCompanyName());
        return dto;
    }
}
