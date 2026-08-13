package com.medivault.app.controller;

import com.medivault.app.dto.FamilyMemberDto;
import com.medivault.app.dto.FamilyMemberRequest;
import com.medivault.app.service.FamilyMemberService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/v1/family")
@RequiredArgsConstructor
public class FamilyMemberController {

    private final FamilyMemberService familyMemberService;

    @GetMapping
    public ResponseEntity<List<FamilyMemberDto>> getAllFamilyMembers(Principal principal) {
        return ResponseEntity.ok(familyMemberService.getAllFamilyMembers(principal.getName()));
    }

    @PostMapping
    public ResponseEntity<FamilyMemberDto> addFamilyMember(
            @Valid @RequestBody FamilyMemberRequest request,
            Principal principal) {
        return new ResponseEntity<>(familyMemberService.addFamilyMember(principal.getName(), request), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    public ResponseEntity<FamilyMemberDto> updateFamilyMember(
            @PathVariable Long id,
            @Valid @RequestBody FamilyMemberRequest request,
            Principal principal) {
        return ResponseEntity.ok(familyMemberService.updateFamilyMember(principal.getName(), id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteFamilyMember(
            @PathVariable Long id,
            Principal principal) {
        familyMemberService.deleteFamilyMember(principal.getName(), id);
        return ResponseEntity.noContent().build();
    }
}
