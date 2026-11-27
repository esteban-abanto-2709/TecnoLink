package com.tecnolink.tecnolink.iam.interfaces.rest.resources;

import com.tecnolink.tecnolink.iam.domain.model.enums.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record RegisterRequest(
        @NotBlank @Size(max = 80) String firstName,
        @NotBlank @Size(max = 80) String lastName,
        @NotBlank @Email @Size(max = 120) String email,
        @NotBlank @Size(min = 8, max = 72) String password,
        @Size(max = 20) String phone,
        @NotNull Role role,
        @Size(max = 120) String businessName,
        @Pattern(regexp = "\\d{11}") String ruc,
        @Size(max = 80) String district,
        @Size(max = 1000) String description
) {}
