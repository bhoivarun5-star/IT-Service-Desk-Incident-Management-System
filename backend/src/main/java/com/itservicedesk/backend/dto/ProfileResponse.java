package com.itservicedesk.backend.dto;

import java.time.Instant;

public record ProfileResponse(
        Integer id,
        String fullName,
        String email,
        String mobileNumber,
        String department,
        String role,
        String employeeId,
        String designation,
        String location,
        String bio,
        String avatarUrl,
        boolean notifyEmail,
        boolean notifyTicketUpdates,
        boolean notifySms,
        Instant createdAt
) {
}
