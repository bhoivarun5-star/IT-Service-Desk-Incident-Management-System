package com.itservicedesk.backend.service;

import com.itservicedesk.backend.dto.ChangePasswordRequest;
import com.itservicedesk.backend.dto.ProfileResponse;
import com.itservicedesk.backend.dto.UpdateProfileRequest;
import com.itservicedesk.backend.exception.BadRequestException;
import com.itservicedesk.backend.exception.InvalidCredentialsException;
import com.itservicedesk.backend.model.User;
import com.itservicedesk.backend.model.UserProfile;
import com.itservicedesk.backend.repository.UserProfileRepository;
import com.itservicedesk.backend.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ProfileService {

    private final UserRepository userRepository;
    private final UserProfileRepository profileRepository;
    private final PasswordEncoder passwordEncoder;

    public ProfileService(
            UserRepository userRepository,
            UserProfileRepository profileRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.userRepository = userRepository;
        this.profileRepository = profileRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public ProfileResponse getProfile(String email) {
        User user = findUser(email);
        UserProfile profile = getOrCreateProfile(user);
        return toResponse(user, profile);
    }

    @Transactional
    public ProfileResponse updateProfile(String email, UpdateProfileRequest request) {
        User user = findUser(email);
        user.setFullName(request.fullName().trim());
        user.setMobileNumber(request.mobileNumber().trim());
        user.setDepartment(request.department().trim());
        User savedUser = userRepository.save(user);

        UserProfile profile = getOrCreateProfile(savedUser);
        if (request.employeeId() != null && !request.employeeId().isBlank()) {
            profile.setEmployeeId(request.employeeId().trim());
        }
        if (request.designation() != null && !request.designation().isBlank()) {
            profile.setDesignation(request.designation().trim());
        }
        if (request.location() != null && !request.location().isBlank()) {
            profile.setLocation(request.location().trim());
        }
        if (request.bio() != null) {
            profile.setBio(request.bio().trim());
        }
        if (request.avatarUrl() != null) {
            profile.setAvatarUrl(request.avatarUrl());
        }
        if (request.notifyEmail() != null) {
            profile.setNotifyEmail(request.notifyEmail());
        }
        if (request.notifyTicketUpdates() != null) {
            profile.setNotifyTicketUpdates(request.notifyTicketUpdates());
        }
        if (request.notifySms() != null) {
            profile.setNotifySms(request.notifySms());
        }

        UserProfile savedProfile = profileRepository.save(profile);
        return toResponse(savedUser, savedProfile);
    }

    @Transactional
    public void changePassword(String email, ChangePasswordRequest request) {
        if (!request.newPassword().equals(request.confirmNewPassword())) {
            throw new BadRequestException("New password and confirmation do not match.");
        }

        User user = findUser(email);
        if (!passwordEncoder.matches(request.currentPassword(), user.getPasswordHash())) {
            throw new InvalidCredentialsException("Current password is incorrect.");
        }

        user.setPasswordHash(passwordEncoder.encode(request.newPassword()));
        userRepository.save(user);
    }

    private User findUser(String email) {
        return userRepository.findByEmailIgnoreCase(email.trim())
                .orElseThrow(() -> new InvalidCredentialsException("User account not found."));
    }

    private UserProfile getOrCreateProfile(User user) {
        return profileRepository.findByUserEmailIgnoreCase(user.getEmail())
                .orElseGet(() -> {
                    UserProfile created = new UserProfile();
                    created.setUserEmail(user.getEmail().toLowerCase());
                    created.setEmployeeId(String.format("EMP-%d", 1020 + user.getId()));
                    created.setDesignation("Software Engineer");
                    created.setLocation("Bangalore, India");
                    created.setBio("Passionate about technology and IT support services.");
                    return profileRepository.save(created);
                });
    }

    private ProfileResponse toResponse(User user, UserProfile profile) {
        return new ProfileResponse(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getMobileNumber(),
                user.getDepartment(),
                user.getRole().name(),
                profile.getEmployeeId(),
                profile.getDesignation(),
                profile.getLocation(),
                profile.getBio(),
                profile.getAvatarUrl(),
                profile.isNotifyEmail(),
                profile.isNotifyTicketUpdates(),
                profile.isNotifySms(),
                user.getCreatedAt()
        );
    }
}
