package com.tecnolink.tecnolink.reviews.application;

import com.tecnolink.tecnolink.catalog.application.CatalogService;
import com.tecnolink.tecnolink.iam.application.AuthService;
import com.tecnolink.tecnolink.loyalty.application.LoyaltyService;
import com.tecnolink.tecnolink.reviews.domain.model.aggregates.Review;
import com.tecnolink.tecnolink.reviews.domain.repositories.ReviewRepository;
import com.tecnolink.tecnolink.shared.domain.exceptions.BusinessRuleException;
import com.tecnolink.tecnolink.suppliers.application.SupplierService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;

@Service
public class ReviewService {

    public static final int REVIEW_POINTS = 50;

    private final ReviewRepository reviewRepository;
    private final CatalogService catalogService;
    private final SupplierService supplierService;
    private final AuthService authService;
    private final LoyaltyService loyaltyService;

    public ReviewService(ReviewRepository reviewRepository, CatalogService catalogService,
                         SupplierService supplierService, AuthService authService, LoyaltyService loyaltyService) {
        this.reviewRepository = reviewRepository;
        this.catalogService = catalogService;
        this.supplierService = supplierService;
        this.authService = authService;
        this.loyaltyService = loyaltyService;
    }

    public TargetReviews getReviews(String targetId) {
        List<Review> reviews = reviewRepository.findByTargetId(targetId);
        Double average = reviews.isEmpty() ? null
                : Math.round(reviews.stream().mapToInt(Review::getRating).average().getAsDouble() * 10) / 10.0;
        return new TargetReviews(reviews.stream().map(this::toView).toList(), average);
    }

    @Transactional
    public ReviewView publish(String clientId, String targetId, int rating, String comment) {
        if (!authService.isClient(clientId)) {
            throw new BusinessRuleException("Client not found: " + clientId);
        }
        String targetName = catalogService.findListingName(targetId)
                .or(() -> supplierService.findSupplierName(targetId))
                .orElseThrow(() -> new BusinessRuleException("Review target not found: " + targetId));
        Review review = reviewRepository.save(new Review(null, clientId, targetId, rating, comment,
                LocalDate.now(ZoneId.of("America/Lima"))));
        loyaltyService.awardPoints(clientId, REVIEW_POINTS, "Reseña de " + targetName);
        return toView(review);
    }

    private ReviewView toView(Review review) {
        return new ReviewView(review.getId(), review.getTargetId(), review.getClientId(),
                authService.getUser(review.getClientId()).name(), review.getRating(), review.getComment(),
                review.getDate());
    }
}
