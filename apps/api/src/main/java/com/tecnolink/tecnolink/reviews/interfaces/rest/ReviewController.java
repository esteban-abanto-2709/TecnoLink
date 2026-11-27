package com.tecnolink.tecnolink.reviews.interfaces.rest;

import com.tecnolink.tecnolink.reviews.application.ReviewService;
import com.tecnolink.tecnolink.reviews.application.ReviewView;
import com.tecnolink.tecnolink.reviews.application.TargetReviews;
import com.tecnolink.tecnolink.reviews.interfaces.rest.documentation.ReviewApi;
import com.tecnolink.tecnolink.reviews.interfaces.rest.resources.CreateReviewRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/reviews")
public class ReviewController implements ReviewApi {
    private final ReviewService reviewService;

    public ReviewController(ReviewService reviewService) {
        this.reviewService = reviewService;
    }

    @Override
    @GetMapping
    public TargetReviews list(@RequestParam String targetId) {
        return reviewService.getReviews(targetId);
    }

    @Override
    @PostMapping
    public ResponseEntity<ReviewView> create(@Valid @RequestBody CreateReviewRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(reviewService.publish(
                request.clientId(), request.targetId(), request.rating(), request.comment()));
    }
}
