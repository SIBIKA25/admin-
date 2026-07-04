package com.alumni.controller;

import com.alumni.dto.ApiResponse;
import com.alumni.model.User;
import com.alumni.repository.UserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final UserRepository userRepository;

    public AdminController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @GetMapping("/pending-registrations")
    public ResponseEntity<List<User>> pendingRegistrations() {
        return ResponseEntity.ok(userRepository.findAll().stream()
                .filter(u -> u.getStatus() == User.Status.PENDING)
                .toList());
    }

    @PutMapping("/approve/{userId}")
    public ResponseEntity<ApiResponse> approve(@PathVariable Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        user.setStatus(User.Status.APPROVED);
        userRepository.save(user);
        return ResponseEntity.ok(new ApiResponse(true, "User approved"));
    }

    @PutMapping("/reject/{userId}")
    public ResponseEntity<ApiResponse> reject(@PathVariable Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        user.setStatus(User.Status.REJECTED);
        userRepository.save(user);
        return ResponseEntity.ok(new ApiResponse(true, "User rejected"));
    }
}
