package com.jobportal.repository;

import com.jobportal.model.Application;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ApplicationRepository extends JpaRepository<Application, Long> {

    List<Application> findByStudentId(Long studentId);

    List<Application> findByVacancyId(Long vacancyId);

    Optional<Application> findByVacancyIdAndStudentId(Long vacancyId, Long studentId);

    boolean existsByVacancyIdAndStudentId(Long vacancyId, Long studentId);

    List<Application> findByStudentIdOrderByAppliedAtDesc(Long studentId);

    List<Application> findByVacancyIdOrderByAppliedAtDesc(Long vacancyId);

    void deleteByVacancyId(Long vacancyId);
}
