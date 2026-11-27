package com.tecnolink.tecnolink.orders.interfaces.rest;

import com.tecnolink.tecnolink.orders.application.OrderItem;
import com.tecnolink.tecnolink.orders.application.OrderService;
import com.tecnolink.tecnolink.orders.application.OrderView;
import com.tecnolink.tecnolink.orders.interfaces.rest.documentation.OrderApi;
import com.tecnolink.tecnolink.orders.interfaces.rest.resources.CreateOrderRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/users/{userId}/orders")
public class OrderController implements OrderApi {
    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @Override
    @GetMapping
    public List<OrderView> list(@PathVariable String userId) {
        return orderService.getOrders(userId);
    }

    @Override
    @PostMapping
    public ResponseEntity<OrderView> create(@PathVariable String userId,
                                            @Valid @RequestBody CreateOrderRequest request) {
        List<OrderItem> items = request.lines().stream()
                .map(line -> new OrderItem(line.itemId(), line.quantity()))
                .toList();
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(orderService.place(userId, items, request.paymentMethod()));
    }
}
