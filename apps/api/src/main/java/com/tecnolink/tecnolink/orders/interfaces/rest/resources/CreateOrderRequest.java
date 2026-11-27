package com.tecnolink.tecnolink.orders.interfaces.rest.resources;

import com.tecnolink.tecnolink.orders.domain.model.enums.PaymentMethod;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.util.List;

public record CreateOrderRequest(
        @NotNull PaymentMethod paymentMethod,
        @NotEmpty List<@Valid OrderLineRequest> lines
) {}
