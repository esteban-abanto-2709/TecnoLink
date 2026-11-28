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
import java.util.HashSet;
import java.util.List;
import java.util.Set;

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
        Set<String> itemIds = new HashSet<>();
        for (OrderItem item : items) {
            if (!itemIds.add(item.itemId())) {
                throw new BusinessRuleException("Item " + item.itemId() + " is repeated");
            }
        }
        List<OrderDetail> details = new ArrayList<>();
        for (OrderItem item : items) {
            ListingSummary listing = catalogService.findActiveListing(item.itemId())
                    .orElseThrow(() -> new BusinessRuleException(
                            "Item not found or not available: " + item.itemId()));
            catalogService.reserveStock(item.itemId(), item.quantity());
            details.add(new OrderDetail(item.itemId(), listing.name(), item.quantity(), listing.price(),
                    round2(listing.price() * item.quantity())));
        }
        double total = round2(details.stream().mapToDouble(OrderDetail::getSubtotal).sum());
        OrderView order = toView(orderRepository.save(new Order(null, clientId,
                LocalDate.now(ZoneId.of("America/Lima")), total, paymentMethod, details)));
        if (order.pointsEarned() > 0) {
            loyaltyService.awardPoints(clientId, order.pointsEarned(), "Compra " + order.id());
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
                (int) Math.floor(order.getTotal() / 10));
    }

    private static double round2(double amount) {
        return Math.round(amount * 100) / 100.0;
    }
}
