package com.tecnolink.tecnolink.reviews.infrastructure.persistence.jpa.repositories;

import com.tecnolink.tecnolink.reviews.infrastructure.persistence.jpa.entities.ReviewJpaEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ReviewJpaRepository extends JpaRepository<ReviewJpaEntity, Long> {
    List<ReviewJpaEntity> findByTargetIdOrderByDateDescIdDesc(String targetId);
}
