package com.itservicedesk.backend.dto;

import java.time.Instant;

public record TicketResponse(
        Long id,
        String ticketCode,
        String issueTitle,
        String category,
        String priority,
        String status,
        String description,
        String attachmentName,
        Long attachmentSize,
        Instant createdAt
) {
}
