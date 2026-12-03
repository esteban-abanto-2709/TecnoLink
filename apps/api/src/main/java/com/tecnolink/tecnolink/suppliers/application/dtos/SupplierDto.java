package com.tecnolink.tecnolink.suppliers.application.dtos;

import com.tecnolink.tecnolink.suppliers.domain.model.enums.SupplierStatus;

import java.time.LocalDate;

public record SupplierDto(
        String id,
        String name,
        String ruc,
        String phone,
        String district,
        String description,
        int since,
        boolean verified,
        SupplierStatus status,
        String reviewNote,
        LocalDate reviewedOn
) {
}
