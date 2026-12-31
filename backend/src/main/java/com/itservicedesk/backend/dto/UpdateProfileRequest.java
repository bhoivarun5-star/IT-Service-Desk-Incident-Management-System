package com.itservicedesk.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record UpdateProfileRequest(
        @NotBlank(message = "Full name is required")
        @Size(min = 2, max = 100, message = "Full name must be between 2 and 100 characters")
        String fullName,

        @NotBlank(message = "Phone number is required")
        @Pattern(regexp = "^[+]?[0-9\\s\\-()]{7,15}$", message = "Please enter a valid phone number (7-15 characters)")
        String mobileNumber,

        @NotBlank(message = "Department is required")
        @Size(max = 100)
        String department,

        @Size(max = 30)
        String employeeId,

        @Size(max = 100)
        String designation,

        @Size(max = 120)
        String location,

        @Size(max = 200, message = "Bio cannot exceed 200 characters")
        String bio,

        String avatarUrl,

        Boolean notifyEmail,
        Boolean notifyTicketUpdates,
        Boolean notifySms
) {
}
