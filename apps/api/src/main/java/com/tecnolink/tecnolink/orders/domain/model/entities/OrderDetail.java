package com.tecnolink.tecnolink.orders.domain.model.entities;

import com.tecnolink.tecnolink.shared.domain.exceptions.BusinessRuleException;

public class OrderDetail {
    private final String listingId;
    private final String name;
    private final int quantity;
    private final double unitPrice;
    private final double subtotal;

    public OrderDetail(String listingId, String name, int quantity, double unitPrice, double subtotal) {
        if (listingId == null || listingId.isBlank()) {
            throw new BusinessRuleException("Order detail listing is required");
        }
        if (name == null || name.isBlank()) {
            throw new BusinessRuleException("Order detail name is required");
        }
        if (quantity <= 0) {
            throw new BusinessRuleException("Order detail quantity must be greater than zero");
        }
        if (unitPrice < 0 || subtotal < 0) {
            throw new BusinessRuleException("Order detail amounts cannot be negative");
        }
        this.listingId = listingId;
        this.name = name;
        this.quantity = quantity;
        this.unitPrice = unitPrice;
        this.subtotal = subtotal;
    }

    public static OrderDetail of(String listingId, String name, int quantity, double unitPrice) {
        return new OrderDetail(listingId, name, quantity, unitPrice, Math.round(unitPrice * quantity * 100) / 100.0);
    }

    public String getListingId() {
        return listingId;
    }

    public String getName() {
        return name;
    }

    public int getQuantity() {
        return quantity;
    }

    public double getUnitPrice() {
        return unitPrice;
    }

    public double getSubtotal() {
        return subtotal;
    }
}
