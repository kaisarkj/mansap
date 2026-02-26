package com.jobportal.service;

import com.jobportal.dto.VacancyDTO;
import com.jobportal.exception.ResourceNotFoundException;
import com.jobportal.model.EmployerProfile;
import com.jobportal.model.Vacancy;
import com.jobportal.repository.EmployerProfileRepository;
import com.jobportal.repository.VacancyRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class VacancyService {

    private final VacancyRepository vacancyRepository;
    private final EmployerProfileRepository employerProfileRepository;

    public Page<VacancyDTO> getAllActiveVacancies(Pageable pageable) {
        return vacancyRepository.findByIsActiveTrueAndStatus(Vacancy.VacancyStatus.APPROVED, pageable)
                .map(this::convertToDTO);
    }

    public VacancyDTO getVacancyById(Long id) {
        Vacancy vacancy = vacancyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Vacancy not found with id: " + id));
        return convertToDTO(vacancy);
    }

    public Page<VacancyDTO> searchVacancies(String keyword, Pageable pageable) {
        return vacancyRepository.searchVacancies(keyword, pageable)
                .map(this::convertToDTO);
    }

    public Page<VacancyDTO> searchVacanciesByFilters(
            String keyword, String type, String location,
            java.math.BigDecimal minSalary, java.math.BigDecimal maxSalary,
            Pageable pageable) {

        Vacancy.VacancyType vacancyType = null;
        if (type != null && !type.isEmpty() && !type.equals("ALL")) {
            try {
                vacancyType = Vacancy.VacancyType.valueOf(type);
            } catch (IllegalArgumentException e) {
                // Ignore invalid type
            }
        }

        return vacancyRepository.findByFilters(keyword, vacancyType, location, minSalary, maxSalary, pageable)
                .map(this::convertToDTO);
    }

    @Transactional
    public VacancyDTO createVacancy(VacancyDTO vacancyDTO, Long userId) {
        EmployerProfile employer = employerProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Employer profile not found"));

        Vacancy vacancy = new Vacancy();
        vacancy.setEmployer(employer);

        // Fallback to Kazakh if Russian is empty (to satisfy DB constraints)
        String titleRu = (vacancyDTO.getTitleRu() != null && !vacancyDTO.getTitleRu().isBlank())
                ? vacancyDTO.getTitleRu()
                : vacancyDTO.getTitleKk();
        String descRu = (vacancyDTO.getDescriptionRu() != null && !vacancyDTO.getDescriptionRu().isBlank())
                ? vacancyDTO.getDescriptionRu()
                : vacancyDTO.getDescriptionKk();

        vacancy.setTitleRu(titleRu);
        vacancy.setTitleKk(vacancyDTO.getTitleKk());
        vacancy.setTitleEn(vacancyDTO.getTitleEn());
        vacancy.setDescriptionRu(descRu);
        vacancy.setDescriptionKk(vacancyDTO.getDescriptionKk());
        vacancy.setDescriptionEn(vacancyDTO.getDescriptionEn());
        vacancy.setType(Vacancy.VacancyType.valueOf(vacancyDTO.getType()));
        vacancy.setLocation(vacancyDTO.getLocation());
        vacancy.setSalaryMin(vacancyDTO.getSalaryMin());
        vacancy.setSalaryMax(vacancyDTO.getSalaryMax());
        vacancy.setCurrency(vacancyDTO.getCurrency());
        vacancy.setRequiredSkills(vacancyDTO.getRequiredSkills());
        vacancy.setExperienceYears(vacancyDTO.getExperienceYears());
        vacancy.setIsActive(true); // Active but Pending
        vacancy.setStatus(Vacancy.VacancyStatus.PENDING); // Default to Pending
        vacancy.setDeadline(vacancyDTO.getDeadline());

        Vacancy savedVacancy = vacancyRepository.save(vacancy);
        return convertToDTO(savedVacancy);
    }

    @Transactional
    public VacancyDTO updateVacancy(Long id, VacancyDTO vacancyDTO, Long userId) {
        Vacancy vacancy = vacancyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Vacancy not found"));

        // Check if the user owns this vacancy
        if (!vacancy.getEmployer().getUser().getId().equals(userId)) {
            throw new RuntimeException("You don't have permission to update this vacancy");
        }

        // Fallback to Kazakh if Russian is empty (to satisfy DB constraints)
        String titleRu = (vacancyDTO.getTitleRu() != null && !vacancyDTO.getTitleRu().isBlank())
                ? vacancyDTO.getTitleRu()
                : vacancyDTO.getTitleKk();
        String descRu = (vacancyDTO.getDescriptionRu() != null && !vacancyDTO.getDescriptionRu().isBlank())
                ? vacancyDTO.getDescriptionRu()
                : vacancyDTO.getDescriptionKk();

        vacancy.setTitleRu(titleRu);
        vacancy.setTitleKk(vacancyDTO.getTitleKk());
        vacancy.setTitleEn(vacancyDTO.getTitleEn());
        vacancy.setDescriptionRu(descRu);
        vacancy.setDescriptionKk(vacancyDTO.getDescriptionKk());
        vacancy.setDescriptionEn(vacancyDTO.getDescriptionEn());
        vacancy.setType(Vacancy.VacancyType.valueOf(vacancyDTO.getType()));
        vacancy.setLocation(vacancyDTO.getLocation());
        vacancy.setSalaryMin(vacancyDTO.getSalaryMin());
        vacancy.setSalaryMax(vacancyDTO.getSalaryMax());
        vacancy.setCurrency(vacancyDTO.getCurrency());
        vacancy.setRequiredSkills(vacancyDTO.getRequiredSkills());
        vacancy.setExperienceYears(vacancyDTO.getExperienceYears());
        vacancy.setDeadline(vacancyDTO.getDeadline());

        // If updated, should it go back to pending?
        // For now, let's keep it as is, or maybe implementing re-approval later.
        // But user asked "must go through admin", implied for new.
        // Let's reset to PENDING on critical updates?
        // "tek admin arkyli otu kerek" implies any publish.
        // Let's set status to PENDING on update just to be safe.
        vacancy.setStatus(Vacancy.VacancyStatus.PENDING);

        Vacancy updatedVacancy = vacancyRepository.save(vacancy);
        return convertToDTO(updatedVacancy);
    }

    @Transactional
    public void deleteVacancy(Long id, Long userId) {
        Vacancy vacancy = vacancyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Vacancy not found"));

        if (!vacancy.getEmployer().getUser().getId().equals(userId)) {
            throw new RuntimeException("You don't have permission to delete this vacancy");
        }

        vacancy.setIsActive(false);
        vacancyRepository.save(vacancy);
    }

    @Transactional
    public void reactivateVacancy(Long id, Long userId) {
        Vacancy vacancy = vacancyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Vacancy not found"));

        if (!vacancy.getEmployer().getUser().getId().equals(userId)) {
            throw new RuntimeException("You don't have permission to reactivate this vacancy");
        }

        vacancy.setIsActive(true);
        // Reactivating doesn't necessarily mean approved.
        // If it was APPROVED, staying APPROVED is fine.
        // If it was PENDING, staying PENDING is fine.
        vacancyRepository.save(vacancy);
    }

    @Transactional
    public void approveVacancy(Long id) {
        Vacancy vacancy = vacancyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Vacancy not found"));
        vacancy.setStatus(Vacancy.VacancyStatus.APPROVED);
        vacancyRepository.save(vacancy);
    }

    @Transactional
    public void rejectVacancy(Long id) {
        Vacancy vacancy = vacancyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Vacancy not found"));
        vacancy.setStatus(Vacancy.VacancyStatus.REJECTED);
        vacancyRepository.save(vacancy);
    }

    public Page<VacancyDTO> getEmployerVacancies(Long userId, Pageable pageable) {
        EmployerProfile employer = employerProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Employer profile not found"));

        return vacancyRepository.findByEmployerId(employer.getId(), pageable)
                .map(this::convertToDTO);
    }

    private VacancyDTO convertToDTO(Vacancy vacancy) {
        VacancyDTO dto = new VacancyDTO();
        dto.setId(vacancy.getId());
        dto.setEmployerId(vacancy.getEmployer().getId());
        dto.setCompanyName(vacancy.getEmployer().getCompanyName());
        dto.setTitleRu(vacancy.getTitleRu());
        dto.setTitleKk(vacancy.getTitleKk());
        dto.setTitleEn(vacancy.getTitleEn());
        dto.setDescriptionRu(vacancy.getDescriptionRu());
        dto.setDescriptionKk(vacancy.getDescriptionKk());
        dto.setDescriptionEn(vacancy.getDescriptionEn());
        dto.setType(vacancy.getType().name());
        dto.setLocation(vacancy.getLocation());
        dto.setSalaryMin(vacancy.getSalaryMin());
        dto.setSalaryMax(vacancy.getSalaryMax());
        dto.setCurrency(vacancy.getCurrency());
        dto.setRequiredSkills(vacancy.getRequiredSkills());
        dto.setExperienceYears(vacancy.getExperienceYears());
        dto.setIsActive(vacancy.getIsActive());
        dto.setStatus(vacancy.getStatus().name());
        dto.setDeadline(vacancy.getDeadline());
        dto.setCreatedAt(vacancy.getCreatedAt());
        dto.setUpdatedAt(vacancy.getUpdatedAt());
        return dto;
    }

}
