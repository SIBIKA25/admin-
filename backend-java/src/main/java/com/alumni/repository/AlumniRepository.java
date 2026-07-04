package com.alumni.repository;

import com.alumni.model.Alumni;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface AlumniRepository extends JpaRepository<Alumni, Long> {

    Optional<Alumni> findByUserId(Long userId);
    Optional<Alumni> findByRegisterNumber(String registerNumber);

    @Query("SELECT a FROM Alumni a WHERE " +
           "(:name IS NULL OR LOWER(a.fullName) LIKE LOWER(CONCAT('%', :name, '%'))) AND " +
           "(:department IS NULL OR a.department = :department) AND " +
           "(:batchYear IS NULL OR a.batchYear = :batchYear) AND " +
           "(:company IS NULL OR LOWER(a.currentCompany) LIKE LOWER(CONCAT('%', :company, '%'))) AND " +
           "(:location IS NULL OR LOWER(a.location) LIKE LOWER(CONCAT('%', :location, '%')))")
    List<Alumni> search(@Param("name") String name,
                         @Param("department") String department,
                         @Param("batchYear") Integer batchYear,
                         @Param("company") String company,
                         @Param("location") String location);

    long countByDepartment(String department);
    long countByBatchYear(Integer batchYear);

    @Query("SELECT a.department, COUNT(a) FROM Alumni a GROUP BY a.department")
    List<Object[]> countGroupByDepartment();

    @Query("SELECT a.batchYear, COUNT(a) FROM Alumni a GROUP BY a.batchYear ORDER BY a.batchYear")
    List<Object[]> countGroupByBatch();

    List<Alumni> findTop10ByOrderByCreatedAtDesc();
}
