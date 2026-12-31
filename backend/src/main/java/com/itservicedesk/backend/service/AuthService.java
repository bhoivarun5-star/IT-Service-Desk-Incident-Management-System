package com.itservicedesk.backend.service;

import com.itservicedesk.backend.dto.LoginRequest;
import com.itservicedesk.backend.dto.LoginResponse;
import com.itservicedesk.backend.dto.RegisterRequest;
import com.itservicedesk.backend.dto.RegisterResponse;
import com.itservicedesk.backend.exception.BadRequestException;
import com.itservicedesk.backend.exception.DuplicateEmailException;
import com.itservicedesk.backend.exception.InvalidCredentialsException;
import com.itservicedesk.backend.model.Role;
import com.itservicedesk.backend.model.User;
import com.itservicedesk.backend.repository.UserRepository;
import com.itservicedesk.backend.security.TokenService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Arrays;
import java.util.List;
import java.util.Map;

@Service
public class AuthService {

    public static final List<String> DEPARTMENTS = List.of(
            "IT Support",
            "Infrastructure & Network",
            "Engineering",
            "Cybersecurity",
            "Human Resources",
            "Finance",
            "Operations"
    );

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final TokenService tokenService;

    public AuthService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            TokenService tokenService
    ) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.tokenService = tokenService;
    }

    @Transactional
    public RegisterResponse register(RegisterRequest request) {
        if (!request.password().equals(request.confirmPassword())) {
            throw new BadRequestException("Password and confirm password do not match.");
        }

        String normalizedEmail = request.email().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new DuplicateEmailException("An account with this email address already exists.");
        }

        Role parsedRole = parseRole(request.role());

        User user = new User();
        user.setFullName(request.fullName().trim());
        user.setEmail(normalizedEmail);
        user.setMobileNumber(request.mobileNumber().trim());
        user.setDepartment(request.department().trim());
        user.setRole(parsedRole);
        user.setPasswordHash(passwordEncoder.encode(request.password()));

        User saved = userRepository.save(user);

        return new RegisterResponse(
                saved.getId(),
                saved.getFullName(),
                saved.getEmail(),
                saved.getMobileNumber(),
                saved.getDepartment(),
                saved.getRole().name(),
                saved.getCreatedAt(),
                "Account created successfully."
        );
    }

    @Transactional(readOnly = true)
    public LoginResponse login(LoginRequest request) {
        User user = userRepository.findByEmailIgnoreCase(request.email().trim())
                .orElseThrow(() -> new InvalidCredentialsException("Invalid email address or password."));

        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw new InvalidCredentialsException("Invalid email address or password.");
        }

        String token = tokenService.generateToken(user);

        return new LoginResponse(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getDepartment(),
                user.getRole().name(),
                token,
                "Login successful."
        );
    }

    @Transactional(readOnly = true)
    public LoginResponse getCurrentUser(String email) {
        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new InvalidCredentialsException("User session is no longer valid."));

        return new LoginResponse(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getDepartment(),
                user.getRole().name(),
                null,
                "Authenticated."
        );
    }

    public Map<String, Object> getRegistrationOptions() {
        List<Map<String, String>> roles = Arrays.stream(Role.values())
                .map(role -> Map.of("value", role.name(), "label", role.getLabel()))
                .toList();

        return Map.of(
                "departments", DEPARTMENTS,
                "roles", roles
        );
    }

    private Role parseRole(String rawRole) {
        String candidate = rawRole.trim();
        for (Role role : Role.values()) {
            if (role.name().equalsIgnoreCase(candidate) || role.getLabel().equalsIgnoreCase(candidate)) {
                return role;
            }
        }
        throw new BadRequestException("Selected role is invalid: " + rawRole);
    }
}
