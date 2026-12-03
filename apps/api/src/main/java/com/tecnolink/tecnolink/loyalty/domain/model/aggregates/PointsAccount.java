package com.tecnolink.tecnolink.loyalty.domain.model.aggregates;

import com.tecnolink.tecnolink.shared.domain.exceptions.BusinessRuleException;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;

public class PointsAccount {
    private final String userId;
    private final List<PointsMovement> movements;

    public PointsAccount(String userId, List<PointsMovement> movements) {
        if (userId == null || userId.isBlank()) {
            throw new BusinessRuleException("Points account user is required");
        }
        List<PointsMovement> sorted = movements == null ? new ArrayList<>() : new ArrayList<>(movements);
        sorted.sort(Comparator.comparing(PointsMovement::getDate).reversed());
        this.userId = userId;
        this.movements = sorted;
    }

    public String getUserId() {
        return userId;
    }

    public List<PointsMovement> getMovements() {
        return Collections.unmodifiableList(movements);
    }

    public int balance() {
        return movements.stream().mapToInt(PointsMovement::getPoints).sum();
    }

    public List<String> usedBenefits() {
        return movements.stream().map(PointsMovement::getBenefitId).filter(id -> id != null).distinct().toList();
    }

    public PointsMovement redeem(Benefit benefit, String movementId, LocalDate date) {
        if (usedBenefits().contains(benefit.getId())) {
            throw new BusinessRuleException("Benefit " + benefit.getId() + " was already redeemed");
        }
        int balance = balance();
        if (balance < benefit.getCost()) {
            throw new BusinessRuleException("Not enough points: balance " + balance + ", cost " + benefit.getCost());
        }
        return new PointsMovement(movementId, userId, date, "Canje: " + benefit.getName(),
                -benefit.getCost(), benefit.getId());
    }
}
