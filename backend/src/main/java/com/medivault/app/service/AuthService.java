package com.medivault.app.service;

import com.medivault.app.dto.AuthResponse;
import com.medivault.app.dto.LoginRequest;
import com.medivault.app.dto.RegisterRequest;
import com.medivault.app.exception.BadRequestException;
import com.medivault.app.model.Account;
import com.medivault.app.model.FamilyMember;
import com.medivault.app.repository.AccountRepository;
import com.medivault.app.repository.FamilyMemberRepository;
import com.medivault.app.security.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Collections;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final AccountRepository accountRepository;
    private final FamilyMemberRepository familyMemberRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final AuthenticationManager authenticationManager;

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (accountRepository.findByEmail(request.getEmail()).isPresent()) {
            throw new BadRequestException("Email already in use.");
        }

        // 1. Create the Account (Authentication Entity)
        Account account = Account.builder()
                .email(request.getEmail())
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .status(Account.AccountStatus.ACTIVE)
                .isVerified(false) // Will require email verification in Phase 5
                .createdAt(LocalDateTime.now())
                .build();

        Account savedAccount = accountRepository.save(account);

        // 2. Create the Owner's FamilyMember profile (Patient Entity)
        FamilyMember ownerProfile = FamilyMember.builder()
                .accountId(savedAccount.getId())
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .dateOfBirth(request.getDateOfBirth() != null ? request.getDateOfBirth() : LocalDate.now())
                .gender(request.getGender() != null && !request.getGender().isBlank() ? FamilyMember.Gender.valueOf(request.getGender().toUpperCase()) : FamilyMember.Gender.PREFER_NOT_TO_SAY)
                .relationshipToOwner(FamilyMember.Relationship.SELF)
                .createdAt(LocalDateTime.now())
                .build();

        familyMemberRepository.save(ownerProfile);

        // 3. Generate JWTs
        User userDetails = new User(savedAccount.getEmail(), savedAccount.getPasswordHash(), Collections.emptyList());
        String jwtToken = jwtUtil.generateToken(userDetails);
        String refreshToken = jwtUtil.generateRefreshToken(userDetails);

        return AuthResponse.builder()
                .token(jwtToken)
                .refreshToken(refreshToken)
                .email(savedAccount.getEmail())
                .accountId(savedAccount.getId())
                .build();
    }

    public AuthResponse login(LoginRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.getEmail(),
                        request.getPassword()
                )
        );

        Account account = accountRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new BadRequestException("Invalid email or password"));

        User userDetails = new User(account.getEmail(), account.getPasswordHash(), Collections.emptyList());
        String jwtToken = jwtUtil.generateToken(userDetails);
        String refreshToken = jwtUtil.generateRefreshToken(userDetails);

        return AuthResponse.builder()
                .token(jwtToken)
                .refreshToken(refreshToken)
                .email(account.getEmail())
                .accountId(account.getId())
                .build();
    }

    public AuthResponse refreshToken(com.medivault.app.dto.RefreshTokenRequest request) {
        String reqToken = request.getRefreshToken();
        String userEmail = jwtUtil.extractUsername(reqToken);

        if (userEmail == null) {
            throw new BadRequestException("Invalid refresh token");
        }

        Account account = accountRepository.findByEmail(userEmail)
                .orElseThrow(() -> new BadRequestException("Account not found"));

        User userDetails = new User(account.getEmail(), account.getPasswordHash(), Collections.emptyList());

        if (jwtUtil.isTokenValid(reqToken, userDetails)) {
            String newAccessToken = jwtUtil.generateToken(userDetails);
            String newRefreshToken = jwtUtil.generateRefreshToken(userDetails); // Refresh Token Rotation

            return AuthResponse.builder()
                    .token(newAccessToken)
                    .refreshToken(newRefreshToken)
                    .email(account.getEmail())
                    .accountId(account.getId())
                    .build();
        }

        throw new BadRequestException("Invalid or expired refresh token");
    }
}
