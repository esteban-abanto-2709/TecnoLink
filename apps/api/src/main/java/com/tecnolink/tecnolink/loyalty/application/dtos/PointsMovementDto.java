package com.tecnolink.tecnolink.loyalty.application.dtos;

import java.time.LocalDate;

public record PointsMovementDto(String id, LocalDate date, String description, int points, String benefitId) {
}
