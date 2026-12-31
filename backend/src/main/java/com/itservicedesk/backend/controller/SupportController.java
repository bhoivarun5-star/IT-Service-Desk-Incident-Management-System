package com.itservicedesk.backend.controller;

import com.itservicedesk.backend.exception.BadRequestException;
import com.itservicedesk.backend.model.SupportMessage;
import com.itservicedesk.backend.repository.SupportMessageRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/support")
public class SupportController {

    private static final long MAX_ATTACHMENT_BYTES = 10L * 1024 * 1024;
    private final SupportMessageRepository supportMessageRepository;

    public SupportController(SupportMessageRepository supportMessageRepository) {
        this.supportMessageRepository = supportMessageRepository;
    }

    @GetMapping("/messages/my")
    public ResponseEntity<List<Map<String, Object>>> getMyMessages(Authentication authentication) {
        List<Map<String, Object>> results = supportMessageRepository
                .findByUserEmailIgnoreCaseOrderByCreatedAtDesc(authentication.getName().trim())
                .stream()
                .map(this::toMap)
                .toList();
        return ResponseEntity.ok(results);
    }

    @PostMapping(value = "/messages", consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<Map<String, Object>> sendJsonMessage(
            Authentication authentication,
            @RequestBody Map<String, String> body
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(
                saveMessage(authentication.getName(), body.get("subject"), body.get("message"), null)
        );
    }

    @PostMapping(value = "/messages", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Map<String, Object>> sendMultipartMessage(
            Authentication authentication,
            @RequestParam("subject") String subject,
            @RequestParam("message") String message,
            @RequestParam(value = "attachment", required = false) MultipartFile attachment
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(
                saveMessage(authentication.getName(), subject, message, attachment)
        );
    }

    private Map<String, Object> saveMessage(
            String email,
            String subject,
            String messageText,
            MultipartFile attachment
    ) {
        if (subject == null || subject.isBlank()) {
            throw new BadRequestException("Subject is required.");
        }
        if (messageText == null || messageText.trim().length() < 5) {
            throw new BadRequestException("Message must be at least 5 characters.");
        }

        SupportMessage msg = new SupportMessage();
        msg.setUserEmail(email.trim().toLowerCase());
        msg.setSubject(subject.trim());
        msg.setMessage(messageText.trim());

        if (attachment != null && !attachment.isEmpty()) {
            if (attachment.getSize() > MAX_ATTACHMENT_BYTES) {
                throw new BadRequestException("Attachment exceeds maximum allowed size of 10MB.");
            }
            msg.setAttachmentName(attachment.getOriginalFilename());
            msg.setAttachmentSize(attachment.getSize());
            try {
                msg.setAttachmentData(attachment.getBytes());
            } catch (IOException ex) {
                throw new BadRequestException("Failed to read uploaded attachment.");
            }
        }

        SupportMessage saved = supportMessageRepository.save(msg);
        Map<String, Object> payload = toMap(saved);
        payload.put("confirmation", "Your message has been sent to our IT Support team.");
        return payload;
    }

    private Map<String, Object> toMap(SupportMessage msg) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", msg.getId());
        map.put("subject", msg.getSubject());
        map.put("message", msg.getMessage());
        map.put("attachmentName", msg.getAttachmentName());
        map.put("attachmentSize", msg.getAttachmentSize());
        map.put("createdAt", msg.getCreatedAt());
        return map;
    }
}
