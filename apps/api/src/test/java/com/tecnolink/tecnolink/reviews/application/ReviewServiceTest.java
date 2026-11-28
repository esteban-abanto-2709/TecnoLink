package com.tecnolink.tecnolink.reviews.application;

import com.tecnolink.tecnolink.catalog.application.CatalogService;
import com.tecnolink.tecnolink.iam.application.AuthService;
import com.tecnolink.tecnolink.iam.application.Session;
import com.tecnolink.tecnolink.iam.domain.model.enums.Role;
import com.tecnolink.tecnolink.loyalty.application.LoyaltyService;
import com.tecnolink.tecnolink.reviews.domain.model.aggregates.Review;
import com.tecnolink.tecnolink.reviews.domain.repositories.ReviewRepository;
import com.tecnolink.tecnolink.shared.domain.exceptions.BusinessRuleException;
import com.tecnolink.tecnolink.suppliers.application.SupplierService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatExceptionOfType;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ReviewServiceTest {
    @Mock
    private ReviewRepository reviewRepository;
    @Mock
    private CatalogService catalogService;
    @Mock
    private SupplierService supplierService;
    @Mock
    private AuthService authService;
    @Mock
    private LoyaltyService loyaltyService;
    @InjectMocks
    private ReviewService service;

    private void givenAClient() {
        when(authService.isClient("demo-client")).thenReturn(true);
    }

    private void givenTheClientSession() {
        when(authService.getUser("demo-client")).thenReturn(
                new Session("demo-client", "Ana Diaz", "ana@example.com", Role.CLIENT, null));
    }

    private void givenSavedReviews() {
        when(reviewRepository.save(any())).thenAnswer(invocation -> invocation.getArgument(0));
    }

    private static Review review(long id, int rating) {
        return new Review(id, "demo-client", "lenovo-ideapad-3", rating, "bien", LocalDate.of(2026, 11, 27));
    }

    @Test
    void publishesAReviewAndAwardsPoints() {
        givenAClient();
        givenTheClientSession();
        givenSavedReviews();
        when(catalogService.findListingName("lenovo-ideapad-3")).thenReturn(Optional.of("Lenovo IdeaPad 3"));

        ReviewView view = service.publish("demo-client", "lenovo-ideapad-3", 5, "bien");

        assertThat(view.author()).isEqualTo("Ana Diaz");
        assertThat(view.rating()).isEqualTo(5);
        verify(reviewRepository).save(any());
        verify(loyaltyService).awardPoints("demo-client", 50, "Reseña de Lenovo IdeaPad 3");
    }

    @Test
    void usesTheSupplierNameWhenTheTargetIsASupplier() {
        givenAClient();
        givenTheClientSession();
        givenSavedReviews();
        when(catalogService.findListingName("techperu")).thenReturn(Optional.empty());
        when(supplierService.findSupplierName("techperu")).thenReturn(Optional.of("TechPerú"));

        service.publish("demo-client", "techperu", 4, "bien");

        verify(loyaltyService).awardPoints("demo-client", 50, "Reseña de TechPerú");
    }

    @Test
    void rejectsAnAuthorThatIsNotAClient() {
        when(authService.isClient("techperu")).thenReturn(false);

        assertThatExceptionOfType(BusinessRuleException.class)
                .isThrownBy(() -> service.publish("techperu", "lenovo-ideapad-3", 5, "bien"))
                .withMessage("Client not found: techperu");

        verifyNoInteractions(reviewRepository, loyaltyService);
    }

    @Test
    void rejectsAnUnknownTarget() {
        givenAClient();
        when(catalogService.findListingName("missing")).thenReturn(Optional.empty());
        when(supplierService.findSupplierName("missing")).thenReturn(Optional.empty());

        assertThatExceptionOfType(BusinessRuleException.class)
                .isThrownBy(() -> service.publish("demo-client", "missing", 5, "bien"))
                .withMessage("Review target not found: missing");

        verifyNoInteractions(reviewRepository, loyaltyService);
    }

    @Test
    void averagesAndNamesTheAuthors() {
        givenTheClientSession();
        when(reviewRepository.findByTargetId("lenovo-ideapad-3"))
                .thenReturn(List.of(review(3, 4), review(2, 5), review(1, 5)));

        TargetReviews result = service.getReviews("lenovo-ideapad-3");

        assertThat(result.average()).isEqualTo(4.7);
        assertThat(result.reviews()).extracting(ReviewView::author).containsOnly("Ana Diaz");
        assertThat(result.reviews()).extracting(ReviewView::id).containsExactly(3L, 2L, 1L);
    }

    @Test
    void returnsNullAverageWithoutReviews() {
        when(reviewRepository.findByTargetId("lenovo-ideapad-3")).thenReturn(List.of());

        TargetReviews result = service.getReviews("lenovo-ideapad-3");

        assertThat(result.reviews()).isEmpty();
        assertThat(result.average()).isNull();
    }
}
