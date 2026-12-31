package com.itservicedesk.backend.repository;

import com.itservicedesk.backend.model.Ticket;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TicketRepository extends JpaRepository<Ticket, Long> {
    List<Ticket> findByUserEmailIgnoreCaseOrderByCreatedAtDesc(String userEmail);
    boolean existsByUserEmailIgnoreCase(String userEmail);
}
