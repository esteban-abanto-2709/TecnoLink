package com.tecnolink.tecnolink.orders.domain;

import com.tecnolink.tecnolink.orders.domain.model.aggregates.Order;
import com.tecnolink.tecnolink.orders.domain.model.entities.OrderDetail;
import com.tecnolink.tecnolink.orders.domain.model.enums.PaymentMethod;
import com.tecnolink.tecnolink.shared.domain.exceptions.BusinessRuleException;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatExceptionOfType;

class OrderTest {
    private static OrderDetail detail(String name, int quantity) {
        return new OrderDetail("lenovo-ideapad-3", name, quantity, 100, 100);
    }

    private static Order order(double total, PaymentMethod paymentMethod, List<OrderDetail> details) {
        return new Order(null, "demo-client", LocalDate.of(2026, 11, 27), total, paymentMethod, details);
    }

    @Test
    void rejectsAnOrderWithoutDetails() {
        assertThatExceptionOfType(BusinessRuleException.class)
                .isThrownBy(() -> order(100, PaymentMethod.CARD, List.of()))
                .withMessage("Order must have at least one detail");
    }

    @Test
    void rejectsANegativeTotal() {
        assertThatExceptionOfType(BusinessRuleException.class)
                .isThrownBy(() -> order(-1, PaymentMethod.CARD, List.of(detail("Laptop", 1))))
                .withMessage("Order total cannot be negative");
    }

    @Test
    void rejectsAMissingPaymentMethod() {
        assertThatExceptionOfType(BusinessRuleException.class)
                .isThrownBy(() -> order(100, null, List.of(detail("Laptop", 1))))
                .withMessage("Order payment method is required");
    }

    @Test
    void rejectsADetailWithoutName() {
        assertThatExceptionOfType(BusinessRuleException.class)
                .isThrownBy(() -> detail(null, 1))
                .withMessage("Order detail name is required");
        assertThatExceptionOfType(BusinessRuleException.class)
                .isThrownBy(() -> detail("  ", 1))
                .withMessage("Order detail name is required");
    }

    @Test
    void rejectsADetailWithZeroQuantity() {
        assertThatExceptionOfType(BusinessRuleException.class)
                .isThrownBy(() -> detail("Laptop", 0))
                .withMessage("Order detail quantity must be greater than zero");
    }

    @Test
    void keepsTheDetailsItWasGiven() {
        OrderDetail laptop = detail("Laptop", 1);

        Order order = order(100, PaymentMethod.TRANSFER, List.of(laptop));

        assertThat(order.getDetails()).containsExactly(laptop);
        assertThat(order.getPaymentMethod()).isEqualTo(PaymentMethod.TRANSFER);
    }
}
