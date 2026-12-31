package com.itservicedesk.backend.dto;

import java.time.Instant;

public record RegisterResponse(
        Integer id,
        String fullName,
        String email,
        String mobileNumber,
        String department,
        String role,
        Instant createdAt,
        String message
) {
}
