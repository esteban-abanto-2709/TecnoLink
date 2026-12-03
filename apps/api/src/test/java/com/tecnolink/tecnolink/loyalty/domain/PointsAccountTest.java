package com.tecnolink.tecnolink.loyalty.domain;

import com.tecnolink.tecnolink.loyalty.domain.model.aggregates.Benefit;
import com.tecnolink.tecnolink.loyalty.domain.model.aggregates.PointsAccount;
import com.tecnolink.tecnolink.loyalty.domain.model.aggregates.PointsMovement;
import com.tecnolink.tecnolink.shared.domain.exceptions.BusinessRuleException;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class PointsAccountTest {
    private static final PointsMovement OLDER =
            new PointsMovement("m1", "demo-client", LocalDate.of(2026, 11, 1), "Compra", 200, null);
    private static final PointsMovement NEWER =
            new PointsMovement("m2", "demo-client", LocalDate.of(2026, 11, 20), "Canje", -100, "discount");
    private static final PointsMovement NEWEST_SAME_BENEFIT =
            new PointsMovement("m3", "demo-client", LocalDate.of(2026, 11, 25), "Canje", -10, "discount");

    private static Benefit benefit(int cost) {
        return new Benefit("shipping", "Envio gratis", "Un envio sin costo", cost);
    }

    private static PointsAccount account(PointsMovement... movements) {
        return new PointsAccount("demo-client", List.of(movements));
    }

    @Test
    void sumsTheBalanceOfAllMovements() {
        assertThat(account(OLDER, NEWER).balance()).isEqualTo(100);
    }

    @Test
    void listsMovementsNewestFirst() {
        assertThat(account(OLDER, NEWER).getMovements()).containsExactly(NEWER, OLDER);
    }

    @Test
    void listsEachUsedBenefitOnce() {
        assertThat(account(OLDER, NEWER, NEWEST_SAME_BENEFIT).usedBenefits()).containsExactly("discount");
    }

    @Test
    void redeemCreatesANegativeMovementForTheBenefit() {
        PointsMovement movement = account(OLDER).redeem(benefit(150), "next", LocalDate.of(2026, 12, 1));

        assertThat(movement.getId()).isEqualTo("next");
        assertThat(movement.getUserId()).isEqualTo("demo-client");
        assertThat(movement.getPoints()).isEqualTo(-150);
        assertThat(movement.getBenefitId()).isEqualTo("shipping");
        assertThat(movement.getDescription()).isEqualTo("Canje: Envio gratis");
    }

    @Test
    void redeemAcceptsABalanceEqualToTheCost() {
        assertThat(account(OLDER).redeem(benefit(200), "next", LocalDate.of(2026, 12, 1)).getPoints())
                .isEqualTo(-200);
    }

    @Test
    void redeemRejectsWithoutEnoughPoints() {
        assertThatThrownBy(() -> account(OLDER).redeem(benefit(201), "next", LocalDate.of(2026, 12, 1)))
                .isInstanceOf(BusinessRuleException.class)
                .hasMessage("Not enough points: balance 200, cost 201");
    }

    @Test
    void redeemRejectsTheSameBenefitTwice() {
        Benefit discount = new Benefit("discount", "Descuento", "Un descuento", 50);

        assertThatThrownBy(() -> account(OLDER, NEWER).redeem(discount, "next", LocalDate.of(2026, 12, 1)))
                .isInstanceOf(BusinessRuleException.class)
                .hasMessage("Benefit discount was already redeemed");
    }

    @Test
    void rejectsABlankUser() {
        assertThatThrownBy(() -> new PointsAccount(" ", List.of()))
                .isInstanceOf(BusinessRuleException.class)
                .hasMessage("Points account user is required");
    }

    @Test
    void anEmptyAccountHasNoBalance() {
        PointsAccount empty = new PointsAccount("demo-client", null);

        assertThat(empty.balance()).isZero();
        assertThat(empty.getMovements()).isEmpty();
        assertThat(empty.usedBenefits()).isEmpty();
    }
}
