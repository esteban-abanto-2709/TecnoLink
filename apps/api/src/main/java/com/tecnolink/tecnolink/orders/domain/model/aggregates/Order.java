package com.tecnolink.tecnolink.orders.domain.model.aggregates;

import com.tecnolink.tecnolink.orders.domain.model.entities.OrderDetail;
import com.tecnolink.tecnolink.orders.domain.model.enums.PaymentMethod;

import com.tecnolink.tecnolink.shared.domain.exceptions.BusinessRuleException;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

public class Order {
    private static final int SOLES_PER_POINT = 10;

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

    public static Order place(String clientId, LocalDate date, PaymentMethod paymentMethod,
                              List<OrderDetail> details) {
        double total = 0;
        if (details != null) {
            Set<String> listingIds = new HashSet<>();
            for (OrderDetail detail : details) {
                if (!listingIds.add(detail.getListingId())) {
                    throw new BusinessRuleException("Item " + detail.getListingId() + " is repeated");
                }
                total += detail.getSubtotal();
            }
        }
        return new Order(null, clientId, date, Math.round(total * 100) / 100.0, paymentMethod, details);
    }

    public int earnedPoints() {
        return (int) Math.floor(total / SOLES_PER_POINT);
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
