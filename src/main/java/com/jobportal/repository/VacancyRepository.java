package com.jobportal.repository;

import com.jobportal.model.Vacancy;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface VacancyRepository extends JpaRepository<Vacancy, Long> {

        Page<Vacancy> findByIsActiveTrueAndStatus(Vacancy.VacancyStatus status, Pageable pageable);

        Page<Vacancy> findByEmployerId(Long employerId, Pageable pageable);

        Page<Vacancy> findByTypeAndStatus(Vacancy.VacancyType type, Vacancy.VacancyStatus status, Pageable pageable);

        @Query("SELECT v FROM Vacancy v WHERE v.isActive = true AND v.status = 'APPROVED' AND " +
                        "(:keyword IS NULL OR :keyword = '' OR " +
                        "LOWER(v.titleRu) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
                        "LOWER(v.titleKk) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
                        "LOWER(v.titleEn) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
                        "LOWER(v.descriptionRu) LIKE LOWER(CONCAT('%', :keyword, '%'))) AND " +
                        "(:type IS NULL OR v.type = :type) AND " +
                        "(:location IS NULL OR :location = '' OR LOWER(v.location) LIKE LOWER(CONCAT('%', :location, '%'))) AND "
                        +
                        "(:minSalary IS NULL OR v.salaryMax >= :minSalary) AND " +
                        "(:maxSalary IS NULL OR v.salaryMin <= :maxSalary)")
        Page<Vacancy> findByFilters(
                        @Param("keyword") String keyword,
                        @Param("type") Vacancy.VacancyType type,
                        @Param("location") String location,
                        @Param("minSalary") java.math.BigDecimal minSalary,
                        @Param("maxSalary") java.math.BigDecimal maxSalary,
                        Pageable pageable);

        @Query("SELECT v FROM Vacancy v WHERE v.isActive = true AND v.status = 'APPROVED' AND " +
                        "(LOWER(v.titleRu) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
                        "LOWER(v.titleKk) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
                        "LOWER(v.titleEn) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
                        "LOWER(v.descriptionRu) LIKE LOWER(CONCAT('%', :keyword, '%')))")
        Page<Vacancy> searchVacancies(@Param("keyword") String keyword, Pageable pageable);

        List<Vacancy> findByIsActiveTrueOrderByCreatedAtDesc();

        long countByIsActiveTrue();
}
