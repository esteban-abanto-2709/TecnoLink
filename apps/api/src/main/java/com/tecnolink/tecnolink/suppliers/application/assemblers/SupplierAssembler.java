package com.tecnolink.tecnolink.suppliers.application.assemblers;

import com.tecnolink.tecnolink.suppliers.application.dtos.SupplierDto;
import com.tecnolink.tecnolink.suppliers.domain.model.aggregates.Supplier;

public final class SupplierAssembler {

    private SupplierAssembler() {
    }

    public static SupplierDto toDto(Supplier supplier) {
        return new SupplierDto(
                supplier.getId(),
                supplier.getName(),
                supplier.getRuc(),
                supplier.getPhone(),
                supplier.getDistrict(),
                supplier.getDescription(),
                supplier.getSince(),
                supplier.isVerified(),
                supplier.getStatus(),
                supplier.getReviewNote(),
                supplier.getReviewedOn()
        );
    }
}
