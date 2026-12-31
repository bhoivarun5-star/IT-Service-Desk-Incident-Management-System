package com.itservicedesk.backend.dto;

public record LoginResponse(
        Integer id,
        String fullName,
        String email,
        String department,
        String role,
        String token,
        String message
) {
}
