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

    @Test
    void detailComputesARoundedSubtotal() {
        assertThat(OrderDetail.of("mouse", "Mouse", 2, 49.95).getSubtotal()).isEqualTo(99.90);
        assertThat(OrderDetail.of("cable", "Cable", 3, 0.1).getSubtotal()).isEqualTo(0.3);
    }

    @Test
    void placeComputesTheTotal() {
        Order order = place(List.of(OrderDetail.of("laptop", "Laptop", 1, 2899.90),
                OrderDetail.of("mouse", "Mouse", 2, 49.95)));

        assertThat(order.getTotal()).isEqualTo(2999.80);
        assertThat(order.getId()).isNull();
    }

    @Test
    void placeRejectsRepeatedItems() {
        assertThatExceptionOfType(BusinessRuleException.class)
                .isThrownBy(() -> place(List.of(OrderDetail.of("cable", "Cable", 1, 9.90),
                        OrderDetail.of("cable", "Cable", 2, 9.90))))
                .withMessage("Item cable is repeated");
    }

    @Test
    void placeRejectsEmptyOrNullDetails() {
        assertThatExceptionOfType(BusinessRuleException.class)
                .isThrownBy(() -> place(List.of()))
                .withMessage("Order must have at least one detail");
        assertThatExceptionOfType(BusinessRuleException.class)
                .isThrownBy(() -> place(null))
                .withMessage("Order must have at least one detail");
    }

    @Test
    void earnsOnePointPerTenSoles() {
        assertThat(totalOf(2999.80).earnedPoints()).isEqualTo(299);
        assertThat(totalOf(9.90).earnedPoints()).isZero();
        assertThat(totalOf(10).earnedPoints()).isEqualTo(1);
    }

    @Test
    void rebuildingAnOrderKeepsTheGivenTotal() {
        Order order = order(50, PaymentMethod.CARD, List.of(detail("Laptop", 1)));

        assertThat(order.getTotal()).isEqualTo(50);
    }

    private static Order place(List<OrderDetail> details) {
        return Order.place("demo-client", LocalDate.of(2026, 11, 27), PaymentMethod.CARD, details);
    }

    private static Order totalOf(double total) {
        return order(total, PaymentMethod.CARD, List.of(detail("Laptop", 1)));
    }
}
