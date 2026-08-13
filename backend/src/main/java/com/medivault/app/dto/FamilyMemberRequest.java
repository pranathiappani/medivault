package com.medivault.app.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDate;

@Data
public class FamilyMemberRequest {

    @NotBlank(message = "First name is required")
    private String firstName;

    @NotBlank(message = "Last name is required")
    private String lastName;

    @NotNull(message = "Date of birth is required")
    private LocalDate dateOfBirth;

    @NotBlank(message = "Gender is required")
    private String gender; // Expects MALE, FEMALE, OTHER, PREFER_NOT_TO_SAY

    @NotBlank(message = "Relationship to owner is required")
    private String relationshipToOwner; // Expects SELF, SPOUSE, CHILD, PARENT, SIBLING, OTHER

    private String bloodGroup; // Optional: A_POS, A_NEG, B_POS, B_NEG, AB_POS, AB_NEG, O_POS, O_NEG
}
