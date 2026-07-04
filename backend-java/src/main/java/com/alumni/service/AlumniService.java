package com.alumni.service;

import com.alumni.dto.AlumniDTO;
import com.alumni.model.Alumni;
import com.alumni.repository.AlumniRepository;
import org.springframework.beans.BeanUtils;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class AlumniService {

    private final AlumniRepository alumniRepository;

    public AlumniService(AlumniRepository alumniRepository) {
        this.alumniRepository = alumniRepository;
    }

    public List<Alumni> getAll() {
        return alumniRepository.findAll();
    }

    public Alumni getById(Long id) {
        return alumniRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Alumni not found with id " + id));
    }

    public Alumni create(AlumniDTO dto) {
        Alumni alumni = new Alumni();
        BeanUtils.copyProperties(dto, alumni, "id");
        return alumniRepository.save(alumni);
    }

    public Alumni update(Long id, AlumniDTO dto) {
        Alumni existing = getById(id);
        BeanUtils.copyProperties(dto, existing, "id", "userId", "createdAt");
        return alumniRepository.save(existing);
    }

    public void delete(Long id) {
        alumniRepository.deleteById(id);
    }

    public List<Alumni> search(String name, String department, Integer batchYear,
                                String company, String location) {
        return alumniRepository.search(
                blankToNull(name), blankToNull(department), batchYear,
                blankToNull(company), blankToNull(location));
    }

    public List<Alumni> recentActivity() {
        return alumniRepository.findTop10ByOrderByCreatedAtDesc();
    }

    private String blankToNull(String value) {
        return (value == null || value.isBlank()) ? null : value;
    }
}
