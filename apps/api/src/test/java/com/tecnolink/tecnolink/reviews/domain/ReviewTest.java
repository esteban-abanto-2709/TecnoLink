package com.tecnolink.tecnolink.reviews.domain;

import com.tecnolink.tecnolink.reviews.domain.model.aggregates.Review;
import com.tecnolink.tecnolink.shared.domain.exceptions.BusinessRuleException;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatExceptionOfType;

class ReviewTest {
    private static Review review(int rating, String comment) {
        return new Review(null, "demo-client", "lenovo-ideapad-3", rating, comment, LocalDate.of(2026, 11, 27));
    }

    @Test
    void rejectsARatingOutsideOneToFive() {
        assertThatExceptionOfType(BusinessRuleException.class).isThrownBy(() -> review(0, "bien"));
        assertThatExceptionOfType(BusinessRuleException.class).isThrownBy(() -> review(6, "bien"));
    }

    @Test
    void rejectsACommentOver1000Characters() {
        assertThatExceptionOfType(BusinessRuleException.class)
                .isThrownBy(() -> review(5, "a".repeat(1001)))
                .withMessage("Review comment must be at most 1000 characters");
    }

    @Test
    void trimsTheCommentAndTurnsNullIntoEmpty() {
        assertThat(review(5, "  bien  ").getComment()).isEqualTo("bien");
        assertThat(review(5, null).getComment()).isEmpty();
    }
}
