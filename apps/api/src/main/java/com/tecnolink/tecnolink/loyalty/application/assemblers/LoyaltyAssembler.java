package com.tecnolink.tecnolink.loyalty.application.assemblers;

import com.tecnolink.tecnolink.loyalty.application.dtos.BenefitDto;
import com.tecnolink.tecnolink.loyalty.application.dtos.PointsMovementDto;
import com.tecnolink.tecnolink.loyalty.application.dtos.PointsSummaryDto;
import com.tecnolink.tecnolink.loyalty.domain.model.aggregates.Benefit;
import com.tecnolink.tecnolink.loyalty.domain.model.aggregates.PointsAccount;
import com.tecnolink.tecnolink.loyalty.domain.model.aggregates.PointsMovement;

public final class LoyaltyAssembler {

    private LoyaltyAssembler() {
    }

    public static BenefitDto toDto(Benefit benefit) {
        return new BenefitDto(benefit.getId(), benefit.getName(), benefit.getDescription(), benefit.getCost());
    }

    public static PointsMovementDto toDto(PointsMovement movement) {
        return new PointsMovementDto(movement.getId(), movement.getDate(), movement.getDescription(),
                movement.getPoints(), movement.getBenefitId());
    }

    public static PointsSummaryDto toDto(PointsAccount account) {
        return new PointsSummaryDto(account.balance(),
                account.getMovements().stream().map(LoyaltyAssembler::toDto).toList(), account.usedBenefits());
    }
}
