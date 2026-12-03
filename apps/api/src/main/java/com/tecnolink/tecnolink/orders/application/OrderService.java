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
import com.tecnolink.tecnolink.shared.domain.exceptions.NotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.List;

@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final CatalogService catalogService;
    private final AuthService authService;
    private final LoyaltyService loyaltyService;

    public OrderService(OrderRepository orderRepository, CatalogService catalogService,
                        AuthService authService, LoyaltyService loyaltyService) {
        this.orderRepository = orderRepository;
        this.catalogService = catalogService;
        this.authService = authService;
        this.loyaltyService = loyaltyService;
    }

    @Transactional
    public OrderView place(String clientId, List<OrderItem> items, PaymentMethod paymentMethod) {
        requireClient(clientId);
        List<OrderDetail> details = new ArrayList<>();
        for (OrderItem item : items) {
            ListingSummary listing = catalogService.findActiveListing(item.itemId())
                    .orElseThrow(() -> new BusinessRuleException(
                            "Item not found or not available: " + item.itemId()));
            details.add(OrderDetail.of(item.itemId(), listing.name(), item.quantity(), listing.price()));
        }
        Order placed = Order.place(clientId, LocalDate.now(ZoneId.of("America/Lima")), paymentMethod, details);
        for (OrderItem item : items) {
            catalogService.reserveStock(item.itemId(), item.quantity());
        }
        Order saved = orderRepository.save(placed);
        OrderView order = toView(saved);
        if (saved.earnedPoints() > 0) {
            loyaltyService.awardPoints(clientId, saved.earnedPoints(), "Compra " + order.id());
        }
        return order;
    }

    public List<OrderView> getOrders(String clientId) {
        requireClient(clientId);
        return orderRepository.findByClientId(clientId).stream().map(this::toView).toList();
    }

    private void requireClient(String clientId) {
        if (!authService.isClient(clientId)) {
            throw new NotFoundException("Client " + clientId + " not found");
        }
    }

    private OrderView toView(Order order) {
        String code = "TL-" + order.getDate().getYear() + "-" + String.format("%04d", order.getId());
        List<OrderLineView> lines = order.getDetails().stream()
                .map(detail -> new OrderLineView(detail.getListingId(), detail.getName(), detail.getQuantity(),
                        detail.getUnitPrice()))
                .toList();
        return new OrderView(code, order.getDate(), order.getPaymentMethod(), lines, order.getTotal(),
                order.earnedPoints());
    }
}
