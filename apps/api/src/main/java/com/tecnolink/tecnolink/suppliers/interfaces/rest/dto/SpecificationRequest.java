package com.tecnolink.tecnolink.suppliers.interfaces.rest.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record SpecificationRequest(
        @NotBlank @Size(max = 50) String name,
        @NotBlank @Size(max = 100) String value,
        @Size(max = 20) String unit
) {
}
