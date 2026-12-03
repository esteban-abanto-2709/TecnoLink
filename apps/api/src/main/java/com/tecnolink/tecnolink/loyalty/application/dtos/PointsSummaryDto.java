package com.tecnolink.tecnolink.loyalty.application.dtos;

import java.util.List;

public record PointsSummaryDto(int balance, List<PointsMovementDto> movements, List<String> usedBenefits) {
}
