package com.tecnolink.tecnolink.orders.interfaces.rest.resources;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record OrderLineRequest(
        @NotBlank String itemId,
        @NotNull @Min(1) Integer quantity
) {}
