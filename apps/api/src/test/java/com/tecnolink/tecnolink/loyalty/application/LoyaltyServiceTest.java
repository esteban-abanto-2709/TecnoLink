package com.tecnolink.tecnolink.loyalty.application;

import com.tecnolink.tecnolink.loyalty.domain.model.aggregates.Benefit;
import com.tecnolink.tecnolink.loyalty.domain.model.aggregates.PointsMovement;
import com.tecnolink.tecnolink.loyalty.domain.model.valueobjects.PointsSummary;
import com.tecnolink.tecnolink.loyalty.domain.repositories.BenefitRepository;
import com.tecnolink.tecnolink.loyalty.domain.repositories.PointsMovementRepository;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;

class LoyaltyServiceTest {
    private static final PointsMovement OLDER =
            new PointsMovement("m1", "user", LocalDate.of(2026, 11, 1), "Compra", 200, null);
    private static final PointsMovement NEWER =
            new PointsMovement("m2", "user", LocalDate.of(2026, 11, 20), "Canje", -100, "discount");

    private final LoyaltyService service = new LoyaltyService(new BenefitRepository() {
        @Override
        public List<Benefit> findAll() {
            return List.of();
        }

        @Override
        public Optional<Benefit> findById(String id) {
            return Optional.empty();
        }
    }, new PointsMovementRepository() {
        @Override
        public List<PointsMovement> findByUserId(String userId) {
            return List.of(OLDER, NEWER);
        }

        @Override
        public PointsMovement save(PointsMovement movement) {
            return movement;
        }

        @Override
        public String nextId() {
            return "next";
        }
    });

    @Test
    void summarizesTheImmutableListTheRepositoryReturns() {
        PointsSummary summary = service.getSummary("user");

        assertThat(summary.movements()).containsExactly(NEWER, OLDER);
        assertThat(summary.balance()).isEqualTo(100);
        assertThat(summary.usedBenefits()).containsExactly("discount");
    }
}
