package com.itservicedesk.backend.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record RegisterRequest(
        @NotBlank(message = "Full name is required")
        @Size(min = 2, max = 100, message = "Full name must be between 2 and 100 characters")
        String fullName,

        @NotBlank(message = "Email address is required")
        @Email(message = "Please enter a valid email address")
        @Size(max = 150, message = "Email address cannot exceed 150 characters")
        String email,

        @NotBlank(message = "Mobile number is required")
        @Pattern(regexp = "^[+]?[0-9\\s\\-()]{7,15}$", message = "Please enter a valid mobile number (7-15 characters)")
        String mobileNumber,

        @NotBlank(message = "Department is required")
        @Size(max = 100, message = "Department cannot exceed 100 characters")
        String department,

        @NotBlank(message = "Role is required")
        @Size(max = 50, message = "Role cannot exceed 50 characters")
        String role,

        @NotBlank(message = "Password is required")
        @Size(min = 8, max = 100, message = "Password must be at least 8 characters")
        String password,

        @NotBlank(message = "Please confirm your password")
        String confirmPassword
) {
}
