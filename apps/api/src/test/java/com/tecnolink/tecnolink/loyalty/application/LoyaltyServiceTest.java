package com.tecnolink.tecnolink.loyalty.application;

import com.tecnolink.tecnolink.iam.application.AuthService;
import com.tecnolink.tecnolink.loyalty.domain.model.aggregates.Benefit;
import com.tecnolink.tecnolink.loyalty.domain.model.aggregates.PointsAccount;
import com.tecnolink.tecnolink.loyalty.domain.model.aggregates.PointsMovement;
import com.tecnolink.tecnolink.loyalty.domain.repositories.BenefitRepository;
import com.tecnolink.tecnolink.loyalty.domain.repositories.PointsMovementRepository;
import com.tecnolink.tecnolink.shared.domain.exceptions.BusinessRuleException;
import com.tecnolink.tecnolink.shared.domain.exceptions.NotFoundException;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatExceptionOfType;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class LoyaltyServiceTest {
    private static final PointsMovement OLDER =
            new PointsMovement("m1", "demo-client", LocalDate.of(2026, 11, 1), "Compra", 200, null);
    private static final PointsMovement NEWER =
            new PointsMovement("m2", "demo-client", LocalDate.of(2026, 11, 20), "Canje", -100, "discount");

    @Mock
    private BenefitRepository benefitRepository;
    @Mock
    private PointsMovementRepository movementRepository;
    @Mock
    private AuthService authService;
    @InjectMocks
    private LoyaltyService service;

    private void givenAClient() {
        when(authService.isClient("demo-client")).thenReturn(true);
    }

    private void givenMovements(PointsMovement... movements) {
        when(movementRepository.findByUserId("demo-client")).thenReturn(List.of(movements));
    }

    private void givenABenefit(String id, int cost) {
        when(benefitRepository.findById(id))
                .thenReturn(Optional.of(new Benefit(id, "Envio gratis", "Un envio sin costo", cost)));
    }

    @Test
    void buildsTheAccountFromTheImmutableListTheRepositoryReturns() {
        givenAClient();
        givenMovements(OLDER, NEWER);

        PointsAccount account = service.getAccount("demo-client");

        assertThat(account.getMovements()).containsExactly(NEWER, OLDER);
        assertThat(account.balance()).isEqualTo(100);
        assertThat(account.usedBenefits()).containsExactly("discount");
    }

    @Test
    void rejectsAUserThatIsNotAClient() {
        assertThatThrownBy(() -> service.getAccount("someone")).isInstanceOf(NotFoundException.class);
        assertThatThrownBy(() -> service.awardPoints("someone", 50, "Compra")).isInstanceOf(NotFoundException.class);

        verifyNoInteractions(benefitRepository, movementRepository);
    }

    @Test
    void redeemsWhenTheBalanceIsEnough() {
        givenAClient();
        givenABenefit("shipping", 200);
        givenMovements(OLDER);
        when(movementRepository.nextId()).thenReturn("next");

        service.redeem("demo-client", "shipping");

        ArgumentCaptor<PointsMovement> saved = ArgumentCaptor.forClass(PointsMovement.class);
        verify(movementRepository).save(saved.capture());
        assertThat(saved.getValue().getPoints()).isEqualTo(-200);
        assertThat(saved.getValue().getBenefitId()).isEqualTo("shipping");
        assertThat(saved.getValue().getDescription()).isEqualTo("Canje: Envio gratis");
    }

    @Test
    void rejectsRedeemingWithoutEnoughPoints() {
        givenAClient();
        givenABenefit("shipping", 201);
        givenMovements(OLDER);

        assertThatExceptionOfType(BusinessRuleException.class)
                .isThrownBy(() -> service.redeem("demo-client", "shipping"));

        verify(movementRepository, never()).save(any());
    }

    @Test
    void rejectsRedeemingTheSameBenefitTwice() {
        givenAClient();
        givenABenefit("discount", 50);
        givenMovements(OLDER, NEWER);

        assertThatExceptionOfType(BusinessRuleException.class)
                .isThrownBy(() -> service.redeem("demo-client", "discount"));

        verify(movementRepository, never()).save(any());
    }

    @Test
    void rejectsAnUnknownBenefit() {
        givenAClient();

        assertThatThrownBy(() -> service.redeem("demo-client", "missing")).isInstanceOf(NotFoundException.class);
    }

    @Test
    void rejectsAwardingZeroOrNegativePoints() {
        givenAClient();

        assertThatExceptionOfType(BusinessRuleException.class)
                .isThrownBy(() -> service.awardPoints("demo-client", 0, "Compra"));
        assertThatExceptionOfType(BusinessRuleException.class)
                .isThrownBy(() -> service.awardPoints("demo-client", -5, "Compra"));

        verify(movementRepository, never()).save(any());
    }
}
