package com.medivault.app.service;

import com.medivault.app.dto.FamilyMemberDto;
import com.medivault.app.dto.FamilyMemberRequest;
import com.medivault.app.exception.BadRequestException;
import com.medivault.app.exception.ResourceNotFoundException;
import com.medivault.app.model.Account;
import com.medivault.app.model.FamilyMember;
import com.medivault.app.repository.AccountRepository;
import com.medivault.app.repository.FamilyMemberRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class FamilyMemberService {

    private final FamilyMemberRepository familyMemberRepository;
    private final AccountRepository accountRepository;

    public List<FamilyMemberDto> getAllFamilyMembers(String userEmail) {
        Account account = accountRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Account not found"));
        
        List<FamilyMember> members = familyMemberRepository.findByAccountId(account.getId());
        return members.stream().map(this::mapToDto).collect(Collectors.toList());
    }

    public FamilyMemberDto addFamilyMember(String userEmail, FamilyMemberRequest request) {
        Account account = accountRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Account not found"));

        FamilyMember newMember = FamilyMember.builder()
                .accountId(account.getId())
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .dateOfBirth(request.getDateOfBirth())
                .gender(parseGender(request.getGender()))
                .relationshipToOwner(parseRelationship(request.getRelationshipToOwner()))
                .bloodGroup(parseBloodGroup(request.getBloodGroup()))
                .createdAt(LocalDateTime.now())
                .build();

        FamilyMember savedMember = familyMemberRepository.save(newMember);
        return mapToDto(savedMember);
    }

    public FamilyMemberDto updateFamilyMember(String userEmail, Long memberId, FamilyMemberRequest request) {
        Account account = accountRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Account not found"));

        FamilyMember member = familyMemberRepository.findById(memberId)
                .orElseThrow(() -> new ResourceNotFoundException("Family member not found"));

        // Ensure the member belongs to the authenticated user's account
        if (!member.getAccountId().equals(account.getId())) {
            throw new BadRequestException("Unauthorized access to family member");
        }

        member.setFirstName(request.getFirstName());
        member.setLastName(request.getLastName());
        member.setDateOfBirth(request.getDateOfBirth());
        member.setGender(parseGender(request.getGender()));
        member.setRelationshipToOwner(parseRelationship(request.getRelationshipToOwner()));
        member.setBloodGroup(parseBloodGroup(request.getBloodGroup()));

        FamilyMember updatedMember = familyMemberRepository.save(member);
        return mapToDto(updatedMember);
    }

    public void deleteFamilyMember(String userEmail, Long memberId) {
        Account account = accountRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Account not found"));

        FamilyMember member = familyMemberRepository.findById(memberId)
                .orElseThrow(() -> new ResourceNotFoundException("Family member not found"));

        if (!member.getAccountId().equals(account.getId())) {
            throw new BadRequestException("Unauthorized access to family member");
        }

        // Prevent deleting the owner profile if relationship is SELF
        if (member.getRelationshipToOwner() == FamilyMember.Relationship.SELF) {
            throw new BadRequestException("Cannot delete the primary account owner profile.");
        }

        familyMemberRepository.delete(member);
    }

    // --- Private Helper Methods ---

    private FamilyMemberDto mapToDto(FamilyMember member) {
        return FamilyMemberDto.builder()
                .id(member.getId())
                .firstName(member.getFirstName())
                .lastName(member.getLastName())
                .dateOfBirth(member.getDateOfBirth())
                .gender(member.getGender() != null ? member.getGender().name() : null)
                .relationshipToOwner(member.getRelationshipToOwner() != null ? member.getRelationshipToOwner().name() : null)
                .bloodGroup(member.getBloodGroup() != null ? member.getBloodGroup().name() : null)
                .createdAt(member.getCreatedAt())
                .build();
    }

    private FamilyMember.Gender parseGender(String value) {
        if (value == null || value.isBlank()) return FamilyMember.Gender.PREFER_NOT_TO_SAY;
        try {
            return FamilyMember.Gender.valueOf(value.toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new BadRequestException("Invalid Gender value");
        }
    }

    private FamilyMember.Relationship parseRelationship(String value) {
        if (value == null || value.isBlank()) return FamilyMember.Relationship.OTHER;
        try {
            return FamilyMember.Relationship.valueOf(value.toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new BadRequestException("Invalid Relationship value");
        }
    }

    private FamilyMember.BloodGroup parseBloodGroup(String value) {
        if (value == null || value.isBlank()) return null;
        try {
            return FamilyMember.BloodGroup.valueOf(value.toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new BadRequestException("Invalid Blood Group value");
        }
    }
}
