package com.tecnolink.tecnolink.orders.infrastructure.persistence.jpa.repositories;

import com.tecnolink.tecnolink.orders.infrastructure.persistence.jpa.entities.OrderJpaEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface OrderJpaRepository extends JpaRepository<OrderJpaEntity, Long> {
    List<OrderJpaEntity> findByClientIdOrderByDateDescIdDesc(String clientId);
}
