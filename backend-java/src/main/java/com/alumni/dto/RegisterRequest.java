package com.alumni.dto;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class RegisterRequest {
    @NotBlank @Email
    private String email;

    @NotBlank @Size(min = 6, message = "Password must be at least 6 characters")
    private String password;

    @NotBlank
    private String fullName;

    @NotBlank
    private String registerNumber;

    @NotBlank
    private String department;

    @NotNull
    private Integer batchYear;

    private String phoneNumber;
    private String currentCompany;
    private String jobRole;
    private String location;
}
