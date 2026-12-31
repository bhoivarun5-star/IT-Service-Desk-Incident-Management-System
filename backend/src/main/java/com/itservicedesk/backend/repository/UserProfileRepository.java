package com.itservicedesk.backend.repository;

import com.itservicedesk.backend.model.UserProfile;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UserProfileRepository extends JpaRepository<UserProfile, Long> {
    Optional<UserProfile> findByUserEmailIgnoreCase(String userEmail);
}
