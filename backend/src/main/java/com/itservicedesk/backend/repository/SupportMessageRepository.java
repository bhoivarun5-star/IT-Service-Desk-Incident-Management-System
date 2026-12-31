package com.itservicedesk.backend.repository;

import com.itservicedesk.backend.model.SupportMessage;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface SupportMessageRepository extends JpaRepository<SupportMessage, Long> {
    List<SupportMessage> findByUserEmailIgnoreCaseOrderByCreatedAtDesc(String userEmail);
}
