package com.alumni.controller;

import com.alumni.dto.AlumniDTO;
import com.alumni.dto.ApiResponse;
import com.alumni.model.Alumni;
import com.alumni.service.AlumniService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/alumni")
public class AlumniController {

    private final AlumniService alumniService;

    public AlumniController(AlumniService alumniService) {
        this.alumniService = alumniService;
    }

    @GetMapping
    public ResponseEntity<List<Alumni>> getAll() {
        return ResponseEntity.ok(alumniService.getAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Alumni> getById(@PathVariable Long id) {
        return ResponseEntity.ok(alumniService.getById(id));
    }

    @PostMapping
    public ResponseEntity<Alumni> create(@Valid @RequestBody AlumniDTO dto) {
        return ResponseEntity.ok(alumniService.create(dto));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Alumni> update(@PathVariable Long id, @Valid @RequestBody AlumniDTO dto) {
        return ResponseEntity.ok(alumniService.update(id, dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse> delete(@PathVariable Long id) {
        alumniService.delete(id);
        return ResponseEntity.ok(new ApiResponse(true, "Alumni record deleted"));
    }

    @GetMapping("/search")
    public ResponseEntity<List<Alumni>> search(
            @RequestParam(required = false) String name,
            @RequestParam(required = false) String department,
            @RequestParam(required = false) Integer batchYear,
            @RequestParam(required = false) String company,
            @RequestParam(required = false) String location) {
        return ResponseEntity.ok(alumniService.search(name, department, batchYear, company, location));
    }
}
