package com.tecnolink.tecnolink.loyalty.domain.model.aggregates;

import com.tecnolink.tecnolink.loyalty.domain.model.enums.MovementType;

import com.tecnolink.tecnolink.shared.domain.exceptions.BusinessRuleException;
import java.time.LocalDate;

public class PointsMovement {
    private final String id;
    private final String userId;
    private final LocalDate date;
    private final String description;
    private final int points;
    private final String benefitId;
    private final MovementType type;

    public PointsMovement(String id, String userId, LocalDate date, String description, int points, String benefitId) {
        if (id == null || id.isBlank()) {
            throw new BusinessRuleException("Movement id is required");
        }
        if (userId == null || userId.isBlank()) {
            throw new BusinessRuleException("Movement user is required");
        }
        if (date == null) {
            throw new BusinessRuleException("Movement date is required");
        }
        if (points == 0) {
            throw new BusinessRuleException("Movement points cannot be zero");
        }
        this.id = id;
        this.userId = userId;
        this.date = date;
        this.description = description;
        this.points = points;
        this.benefitId = benefitId;
        this.type = points > 0 ? MovementType.EARN : MovementType.REDEEM;
    }

    public static PointsMovement earn(String id, String userId, LocalDate date, String description, int points) {
        if (points <= 0) {
            throw new BusinessRuleException("Awarded points must be greater than zero");
        }
        return new PointsMovement(id, userId, date, description, points, null);
    }

    public String getId() {
        return id;
    }

    public String getUserId() {
        return userId;
    }

    public LocalDate getDate() {
        return date;
    }

    public String getDescription() {
        return description;
    }

    public int getPoints() {
        return points;
    }

    public String getBenefitId() {
        return benefitId;
    }

    public MovementType getType() {
        return type;
    }
}
