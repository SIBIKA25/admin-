package com.alumni.service;

import com.alumni.repository.AlumniRepository;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.Map;

@Service
public class DashboardService {

    private final AlumniRepository alumniRepository;

    public DashboardService(AlumniRepository alumniRepository) {
        this.alumniRepository = alumniRepository;
    }

    public Map<String, Object> getSummary() {
        Map<String, Object> summary = new HashMap<>();
        summary.put("totalAlumni", alumniRepository.count());

        Map<String, Long> byDept = new LinkedHashMap<>();
        for (Object[] row : alumniRepository.countGroupByDepartment()) {
            byDept.put((String) row[0], (Long) row[1]);
        }
        summary.put("departmentWise", byDept);

        Map<String, Long> byBatch = new LinkedHashMap<>();
        for (Object[] row : alumniRepository.countGroupByBatch()) {
            byBatch.put(String.valueOf(row[0]), (Long) row[1]);
        }
        summary.put("batchWise", byBatch);

        summary.put("recentActivity", alumniRepository.findTop10ByOrderByCreatedAtDesc());
        return summary;
    }
}
