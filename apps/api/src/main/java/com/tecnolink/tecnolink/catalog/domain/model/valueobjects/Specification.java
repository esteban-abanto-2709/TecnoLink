package com.tecnolink.tecnolink.catalog.domain.model.valueobjects;

import com.tecnolink.tecnolink.shared.domain.exceptions.BusinessRuleException;

public record Specification(String name, String value, String unit) {
    public Specification {
        if (name == null || name.isBlank()) {
            throw new BusinessRuleException("Specification name is required");
        }
        if (value == null || value.isBlank()) {
            throw new BusinessRuleException("Specification value is required");
        }
    }
}
