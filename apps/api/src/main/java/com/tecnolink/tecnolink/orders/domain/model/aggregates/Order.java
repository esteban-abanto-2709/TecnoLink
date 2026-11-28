package com.tecnolink.tecnolink.orders.domain.model.aggregates;

import com.tecnolink.tecnolink.orders.domain.model.entities.OrderDetail;
import com.tecnolink.tecnolink.orders.domain.model.enums.PaymentMethod;

import com.tecnolink.tecnolink.shared.domain.exceptions.BusinessRuleException;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

public class Order {
    private final Long id;
    private final String clientId;
    private final LocalDate date;
    private final double total;
    private final PaymentMethod paymentMethod;
    private final List<OrderDetail> details;

    public Order(Long id, String clientId, LocalDate date, double total, PaymentMethod paymentMethod,
                 List<OrderDetail> details) {
        if (clientId == null || clientId.isBlank()) {
            throw new BusinessRuleException("Order client is required");
        }
        if (date == null) {
            throw new BusinessRuleException("Order date is required");
        }
        if (total < 0) {
            throw new BusinessRuleException("Order total cannot be negative");
        }
        if (paymentMethod == null) {
            throw new BusinessRuleException("Order payment method is required");
        }
        if (details == null || details.isEmpty()) {
            throw new BusinessRuleException("Order must have at least one detail");
        }
        this.id = id;
        this.clientId = clientId;
        this.date = date;
        this.total = total;
        this.paymentMethod = paymentMethod;
        this.details = new ArrayList<>(details);
    }

    public Long getId() {
        return id;
    }

    public String getClientId() {
        return clientId;
    }

    public LocalDate getDate() {
        return date;
    }

    public double getTotal() {
        return total;
    }

    public PaymentMethod getPaymentMethod() {
        return paymentMethod;
    }

    public List<OrderDetail> getDetails() {
        return Collections.unmodifiableList(details);
    }
}
