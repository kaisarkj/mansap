package com.jobportal.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "vacancies")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Vacancy {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "employer_id")
    private EmployerProfile employer;

    @Column(name = "title_ru", nullable = false, length = 255)
    private String titleRu;

    @Column(name = "title_kk", length = 255)
    private String titleKk;

    @Column(name = "title_en", length = 255)
    private String titleEn;

    @Column(name = "description_ru", nullable = false, columnDefinition = "TEXT")
    private String descriptionRu;

    @Column(name = "description_kk", columnDefinition = "TEXT")
    private String descriptionKk;

    @Column(name = "description_en", columnDefinition = "TEXT")
    private String descriptionEn;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private VacancyType type;

    @Column(length = 255)
    private String location;

    @Column(name = "salary_min", precision = 10, scale = 2)
    private BigDecimal salaryMin;

    @Column(name = "salary_max", precision = 10, scale = 2)
    private BigDecimal salaryMax;

    @Column(length = 10)
    private String currency = "KZT";

    @Column(name = "required_skills", columnDefinition = "TEXT[]")
    private String[] requiredSkills;

    @Column(name = "experience_years")
    private Integer experienceYears;

    @Column(name = "is_active")
    private Boolean isActive = true;

    private LocalDate deadline;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @Enumerated(EnumType.STRING)
    @Column(length = 20)
    private VacancyStatus status = VacancyStatus.PENDING;

    public enum VacancyType {
        INTERNSHIP, PART_TIME, FULL_TIME, REMOTE
    }

    public enum VacancyStatus {
        PENDING, APPROVED, REJECTED
    }
}
