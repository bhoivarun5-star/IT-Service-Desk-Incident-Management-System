package com.itservicedesk.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CreateTicketRequest(
        @NotBlank(message = "Issue title is required")
        @Size(min = 3, max = 160, message = "Issue title must be between 3 and 160 characters")
        String issueTitle,

        @NotBlank(message = "Category is required")
        @Size(max = 60, message = "Category cannot exceed 60 characters")
        String category,

        @NotBlank(message = "Priority is required")
        String priority,

        @Size(max = 1000, message = "Description cannot exceed 1000 characters")
        String description
) {
}
