package com.tecnolink.tecnolink.orders.application;

import com.tecnolink.tecnolink.catalog.application.CatalogService;
import com.tecnolink.tecnolink.catalog.application.ListingSummary;
import com.tecnolink.tecnolink.iam.application.AuthService;
import com.tecnolink.tecnolink.loyalty.application.LoyaltyService;
import com.tecnolink.tecnolink.orders.domain.model.aggregates.Order;
import com.tecnolink.tecnolink.orders.domain.model.entities.OrderDetail;
import com.tecnolink.tecnolink.orders.domain.model.enums.PaymentMethod;
import com.tecnolink.tecnolink.orders.domain.repositories.OrderRepository;
import com.tecnolink.tecnolink.shared.domain.exceptions.BusinessRuleException;
import com.tecnolink.tecnolink.shared.domain.exceptions.ConflictException;
import com.tecnolink.tecnolink.shared.domain.exceptions.NotFoundException;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatExceptionOfType;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class OrderServiceTest {
    @Mock
    private OrderRepository orderRepository;
    @Mock
    private CatalogService catalogService;
    @Mock
    private AuthService authService;
    @Mock
    private LoyaltyService loyaltyService;
    @InjectMocks
    private OrderService service;

    private void givenAClient() {
        when(authService.isClient("demo-client")).thenReturn(true);
    }

    private void givenAListing(String id, String name, double price) {
        when(catalogService.findActiveListing(id)).thenReturn(Optional.of(new ListingSummary(name, price)));
    }

    private void givenSavedOrdersGetId7() {
        when(orderRepository.save(any())).thenAnswer(invocation -> {
            Order order = invocation.getArgument(0);
            return new Order(7L, order.getClientId(), order.getDate(), order.getTotal(), order.getPaymentMethod(),
                    order.getDetails());
        });
    }

    @Test
    void placesAnOrderWithServerPricesAndAwardsPoints() {
        givenAClient();
        givenSavedOrdersGetId7();
        givenAListing("lenovo-ideapad-3", "Lenovo IdeaPad 3", 2899.90);
        givenAListing("mouse", "Mouse", 49.95);
        String code = "TL-" + LocalDate.now(ZoneId.of("America/Lima")).getYear() + "-0007";

        OrderView view = service.place("demo-client",
                List.of(new OrderItem("lenovo-ideapad-3", 1), new OrderItem("mouse", 2)), PaymentMethod.CARD);

        assertThat(view.id()).isEqualTo(code);
        assertThat(view.total()).isEqualTo(2999.80);
        assertThat(view.paymentMethod()).isEqualTo(PaymentMethod.CARD);
        assertThat(view.lines()).containsExactly(
                new OrderLineView("lenovo-ideapad-3", "Lenovo IdeaPad 3", 1, 2899.90),
                new OrderLineView("mouse", "Mouse", 2, 49.95));
        assertThat(view.pointsEarned()).isEqualTo(299);
        verify(loyaltyService).awardPoints("demo-client", 299, "Compra " + code);
        verify(catalogService).reserveStock("lenovo-ideapad-3", 1);
        verify(catalogService).reserveStock("mouse", 2);
    }

    @Test
    void rejectsTheOrderWhenTheStockRunsOut() {
        givenAClient();
        givenAListing("lenovo-ideapad-3", "Lenovo IdeaPad 3", 2899.90);
        doThrow(new ConflictException("Not enough stock for product lenovo-ideapad-3"))
                .when(catalogService).reserveStock("lenovo-ideapad-3", 11);

        assertThatExceptionOfType(ConflictException.class)
                .isThrownBy(() -> service.place("demo-client", List.of(new OrderItem("lenovo-ideapad-3", 11)),
                        PaymentMethod.CASH))
                .withMessage("Not enough stock for product lenovo-ideapad-3");

        verify(orderRepository, never()).save(any());
        verifyNoInteractions(loyaltyService);
    }

    @Test
    void skipsPointsWhenTheTotalIsUnderTen() {
        givenAClient();
        givenSavedOrdersGetId7();
        givenAListing("cable", "Cable", 9.90);

        OrderView view = service.place("demo-client", List.of(new OrderItem("cable", 1)), PaymentMethod.CASH);

        assertThat(view.pointsEarned()).isZero();
        verifyNoInteractions(loyaltyService);
    }

    @Test
    void rejectsAUserThatIsNotAClient() {
        when(authService.isClient("techperu")).thenReturn(false);

        assertThatExceptionOfType(NotFoundException.class)
                .isThrownBy(() -> service.place("techperu", List.of(new OrderItem("cable", 1)), PaymentMethod.CASH))
                .withMessage("Client techperu not found");
        assertThatExceptionOfType(NotFoundException.class)
                .isThrownBy(() -> service.getOrders("techperu"))
                .withMessage("Client techperu not found");

        verifyNoInteractions(orderRepository, catalogService);
    }

    @Test
    void rejectsAnUnknownOrInactiveItem() {
        givenAClient();
        when(catalogService.findActiveListing("missing")).thenReturn(Optional.empty());

        assertThatExceptionOfType(BusinessRuleException.class)
                .isThrownBy(() -> service.place("demo-client", List.of(new OrderItem("missing", 1)),
                        PaymentMethod.CASH))
                .withMessage("Item not found or not available: missing");

        verify(orderRepository, never()).save(any());
    }

    @Test
    void rejectsARepeatedItem() {
        givenAClient();
        givenAListing("cable", "Cable", 9.90);

        assertThatExceptionOfType(BusinessRuleException.class)
                .isThrownBy(() -> service.place("demo-client",
                        List.of(new OrderItem("cable", 1), new OrderItem("cable", 2)), PaymentMethod.CASH))
                .withMessage("Item cable is repeated");

        verify(catalogService, never()).reserveStock(any(), anyInt());
        verify(orderRepository, never()).save(any());
    }

    @Test
    void listsTheClientOrdersWithTheirCode() {
        givenAClient();
        when(orderRepository.findByClientId("demo-client")).thenReturn(List.of(new Order(12L, "demo-client",
                LocalDate.of(2026, 11, 27), 99.80, PaymentMethod.TRANSFER,
                List.of(new OrderDetail("mouse", "Mouse", 2, 49.90, 99.80)))));

        List<OrderView> orders = service.getOrders("demo-client");

        assertThat(orders).containsExactly(new OrderView("TL-2026-0012", LocalDate.of(2026, 11, 27),
                PaymentMethod.TRANSFER, List.of(new OrderLineView("mouse", "Mouse", 2, 49.90)), 99.80, 9));
    }
}
