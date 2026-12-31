package com.itservicedesk.backend.controller;

import com.itservicedesk.backend.dto.CreateTicketRequest;
import com.itservicedesk.backend.dto.TicketResponse;
import com.itservicedesk.backend.service.TicketService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/tickets")
public class TicketController {

    private final TicketService ticketService;

    public TicketController(TicketService ticketService) {
        this.ticketService = ticketService;
    }

    @GetMapping("/my")
    public ResponseEntity<Map<String, Object>> getMyTickets(Authentication authentication) {
        List<TicketResponse> tickets = ticketService.getMyTickets(authentication.getName());
        return ResponseEntity.ok(Map.of(
                "summary", ticketService.summarize(tickets),
                "tickets", tickets
        ));
    }

    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<TicketResponse> createTicket(
            Authentication authentication,
            @Valid @RequestBody CreateTicketRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ticketService.createTicket(authentication.getName(), request));
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<TicketResponse> createTicketWithAttachment(
            Authentication authentication,
            @RequestParam("issueTitle") String issueTitle,
            @RequestParam("category") String category,
            @RequestParam("priority") String priority,
            @RequestParam(value = "description", required = false, defaultValue = "") String description,
            @RequestParam(value = "attachment", required = false) MultipartFile attachment
    ) {
        CreateTicketRequest request = new CreateTicketRequest(issueTitle, category, priority, description);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ticketService.createTicket(authentication.getName(), request, attachment));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<TicketResponse> updateStatus(
            Authentication authentication,
            @PathVariable("id") Long id,
            @RequestBody Map<String, String> body
    ) {
        return ResponseEntity.ok(
                ticketService.updateTicketStatus(authentication.getName(), id, body.get("status"))
        );
    }
}
