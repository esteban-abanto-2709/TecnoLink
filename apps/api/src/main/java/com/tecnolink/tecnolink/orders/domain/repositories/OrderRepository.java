package com.tecnolink.tecnolink.orders.domain.repositories;

import com.tecnolink.tecnolink.orders.domain.model.aggregates.Order;

import java.util.List;
import java.util.Optional;

public interface OrderRepository {
    Optional<Order> findById(Long id);
    List<Order> findByClientId(String clientId);
    Order save(Order order);
}
