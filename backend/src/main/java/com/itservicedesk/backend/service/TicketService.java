package com.itservicedesk.backend.service;

import com.itservicedesk.backend.dto.CreateTicketRequest;
import com.itservicedesk.backend.dto.TicketResponse;
import com.itservicedesk.backend.exception.BadRequestException;
import com.itservicedesk.backend.model.Ticket;
import com.itservicedesk.backend.repository.TicketRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
public class TicketService {

    private static final long MAX_ATTACHMENT_BYTES = 5L * 1024 * 1024;
    private final TicketRepository ticketRepository;

    public TicketService(TicketRepository ticketRepository) {
        this.ticketRepository = ticketRepository;
    }

    @Transactional(readOnly = true)
    public List<TicketResponse> getMyTickets(String userEmail) {
        String normalized = userEmail.trim().toLowerCase();
        return ticketRepository.findByUserEmailIgnoreCaseOrderByCreatedAtDesc(normalized)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public TicketResponse createTicket(String userEmail, CreateTicketRequest request) {
        return createTicket(userEmail, request, null);
    }

    @Transactional
    public TicketResponse createTicket(String userEmail, CreateTicketRequest request, MultipartFile attachment) {
        if (request.issueTitle() == null || request.issueTitle().trim().length() < 3) {
            throw new BadRequestException("Issue title must be at least 3 characters.");
        }
        if (request.category() == null || request.category().isBlank()) {
            throw new BadRequestException("Issue category is required.");
        }
        if (request.priority() == null || request.priority().isBlank()) {
            throw new BadRequestException("Priority level is required.");
        }

        String normalized = userEmail.trim().toLowerCase();

        String attachmentName = null;
        String attachmentType = null;
        Long attachmentSize = null;
        byte[] attachmentData = null;

        if (attachment != null && !attachment.isEmpty()) {
            if (attachment.getSize() > MAX_ATTACHMENT_BYTES) {
                throw new BadRequestException("Attachment exceeds maximum allowed size of 5MB.");
            }
            attachmentName = attachment.getOriginalFilename();
            attachmentType = attachment.getContentType();
            attachmentSize = attachment.getSize();
            try {
                attachmentData = attachment.getBytes();
            } catch (IOException ex) {
                throw new BadRequestException("Failed to read uploaded attachment.");
            }
        }

        return saveWithAutoCode(
                normalized,
                request.issueTitle().trim(),
                request.category().trim(),
                normalizePriority(request.priority()),
                "Open",
                request.description() == null ? "" : request.description().trim(),
                attachmentName,
                attachmentType,
                attachmentSize,
                attachmentData,
                Instant.now()
        );
    }

    @Transactional
    public TicketResponse updateTicketStatus(String userEmail, Long ticketId, String rawStatus) {
        Ticket ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() -> new BadRequestException("Ticket not found."));

        if (!ticket.getUserEmail().equalsIgnoreCase(userEmail.trim())) {
            throw new BadRequestException("You can only update your own tickets.");
        }

        ticket.setStatus(normalizeStatus(rawStatus));
        return toResponse(ticketRepository.save(ticket));
    }

    public Map<String, Long> summarize(List<TicketResponse> tickets) {
        long total = tickets.size();
        long resolved = tickets.stream().filter(t -> "Resolved".equalsIgnoreCase(t.status())).count();
        long inProgress = tickets.stream().filter(t -> "In Progress".equalsIgnoreCase(t.status())).count();
        long open = tickets.stream().filter(t -> "Open".equalsIgnoreCase(t.status())).count();
        return Map.of(
                "total", total,
                "resolved", resolved,
                "inProgress", inProgress,
                "open", open
        );
    }

    private TicketResponse saveWithAutoCode(
            String email,
            String title,
            String category,
            String priority,
            String status,
            String description,
            String attachmentName,
            String attachmentType,
            Long attachmentSize,
            byte[] attachmentData,
            Instant createdAt
    ) {
        Ticket ticket = new Ticket();
        ticket.setUserEmail(email);
        ticket.setIssueTitle(title);
        ticket.setCategory(category);
        ticket.setPriority(priority);
        ticket.setStatus(status);
        ticket.setDescription(description);
        ticket.setAttachmentName(attachmentName);
        ticket.setAttachmentType(attachmentType);
        ticket.setAttachmentSize(attachmentSize);
        ticket.setAttachmentData(attachmentData);
        ticket.setCreatedAt(createdAt);
        ticket.setTicketCode("TMP-" + UUID.randomUUID().toString().replace("-", "").substring(0, 14));

        Ticket saved = ticketRepository.save(ticket);
        saved.setTicketCode(String.format("TKT-%04d", 1000 + saved.getId()));
        Ticket finalSaved = ticketRepository.save(saved);
        return toResponse(finalSaved);
    }

    private String normalizePriority(String raw) {
        String p = raw.trim().toLowerCase();
        return switch (p) {
            case "high" -> "High";
            case "low" -> "Low";
            default -> "Medium";
        };
    }

    private String normalizeStatus(String raw) {
        if (raw == null) {
            throw new BadRequestException("Status is required.");
        }
        String s = raw.trim().toLowerCase();
        return switch (s) {
            case "open" -> "Open";
            case "in progress", "in_progress" -> "In Progress";
            case "resolved" -> "Resolved";
            default -> throw new BadRequestException("Invalid status: " + raw);
        };
    }

    private TicketResponse toResponse(Ticket ticket) {
        return new TicketResponse(
                ticket.getId(),
                ticket.getTicketCode(),
                ticket.getIssueTitle(),
                ticket.getCategory(),
                ticket.getPriority(),
                ticket.getStatus(),
                ticket.getDescription(),
                ticket.getAttachmentName(),
                ticket.getAttachmentSize(),
                ticket.getCreatedAt()
        );
    }
}
