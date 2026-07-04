package com.alumni.dto;

import lombok.Data;

@Data
public class AlumniDTO {
    private Long id;
    private String fullName;
    private String registerNumber;
    private String department;
    private Integer batchYear;
    private String email;
    private String phoneNumber;
    private String currentCompany;
    private String jobRole;
    private String location;
    private String profilePhoto;
    private String linkedinUrl;
}
