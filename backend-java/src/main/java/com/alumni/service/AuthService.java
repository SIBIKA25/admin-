package com.alumni.service;

import com.alumni.dto.*;
import com.alumni.model.Alumni;
import com.alumni.model.Notification;
import com.alumni.model.User;
import com.alumni.repository.AlumniRepository;
import com.alumni.repository.NotificationRepository;
import com.alumni.repository.UserRepository;
import com.alumni.security.JwtUtil;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final AlumniRepository alumniRepository;
    private final NotificationRepository notificationRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    public AuthService(UserRepository userRepository, AlumniRepository alumniRepository,
                        NotificationRepository notificationRepository,
                        PasswordEncoder passwordEncoder, JwtUtil jwtUtil) {
        this.userRepository = userRepository;
        this.alumniRepository = alumniRepository;
        this.notificationRepository = notificationRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
    }

    public ApiResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            return new ApiResponse(false, "Email already registered");
        }

        User user = User.builder()
                .email(request.getEmail())
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .role(User.Role.ALUMNI)
                .status(User.Status.PENDING) // requires admin approval
                .build();
        user = userRepository.save(user);

        Alumni alumni = Alumni.builder()
                .userId(user.getId())
                .fullName(request.getFullName())
                .registerNumber(request.getRegisterNumber())
                .department(request.getDepartment())
                .batchYear(request.getBatchYear())
                .email(request.getEmail())
                .phoneNumber(request.getPhoneNumber())
                .currentCompany(request.getCurrentCompany())
                .jobRole(request.getJobRole())
                .location(request.getLocation())
                .build();
        alumniRepository.save(alumni);

        notificationRepository.save(Notification.builder()
                .userId(user.getId())
                .title("Registration received")
                .message("Your account is pending admin approval.")
                .type(Notification.Type.INFO)
                .build());

        return new ApiResponse(true, "Registration successful. Awaiting admin approval.");
    }

    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("Invalid email or password"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            throw new RuntimeException("Invalid email or password");
        }
        if (user.getStatus() != User.Status.APPROVED) {
            throw new RuntimeException("Account not approved yet. Please wait for admin approval.");
        }

        user.setLastLogin(LocalDateTime.now());
        userRepository.save(user);

        String token = jwtUtil.generateToken(user.getEmail(), user.getRole().name());
        return new AuthResponse(token, user.getRole().name(), user.getEmail(), "Login successful");
    }
}
