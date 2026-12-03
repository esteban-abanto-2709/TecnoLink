package com.tecnolink.tecnolink.loyalty.domain;

import com.tecnolink.tecnolink.loyalty.domain.model.aggregates.PointsMovement;
import com.tecnolink.tecnolink.loyalty.domain.model.enums.MovementType;
import com.tecnolink.tecnolink.shared.domain.exceptions.BusinessRuleException;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class PointsMovementTest {
    private static final LocalDate DATE = LocalDate.of(2026, 11, 20);

    @Test
    void earnKeepsThePointsAndHasNoBenefit() {
        PointsMovement movement = PointsMovement.earn("m1", "demo-client", DATE, "Compra", 50);

        assertThat(movement.getPoints()).isEqualTo(50);
        assertThat(movement.getType()).isEqualTo(MovementType.EARN);
        assertThat(movement.getBenefitId()).isNull();
    }

    @Test
    void earnRejectsZeroAndNegativePoints() {
        assertThatThrownBy(() -> PointsMovement.earn("m1", "demo-client", DATE, "Compra", 0))
                .isInstanceOf(BusinessRuleException.class)
                .hasMessage("Awarded points must be greater than zero");
        assertThatThrownBy(() -> PointsMovement.earn("m1", "demo-client", DATE, "Compra", -5))
                .isInstanceOf(BusinessRuleException.class)
                .hasMessage("Awarded points must be greater than zero");
    }
}
