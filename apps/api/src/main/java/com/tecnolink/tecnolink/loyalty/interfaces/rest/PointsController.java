package com.tecnolink.tecnolink.loyalty.interfaces.rest;

import com.tecnolink.tecnolink.loyalty.application.LoyaltyService;
import com.tecnolink.tecnolink.loyalty.application.assemblers.LoyaltyAssembler;
import com.tecnolink.tecnolink.loyalty.application.dtos.PointsMovementDto;
import com.tecnolink.tecnolink.loyalty.application.dtos.PointsSummaryDto;
import com.tecnolink.tecnolink.loyalty.interfaces.rest.documentation.PointsApi;
import com.tecnolink.tecnolink.loyalty.interfaces.rest.dto.RedeemBenefitRequest;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/users/{userId}/points")
public class PointsController implements PointsApi {

    private final LoyaltyService loyaltyService;

    public PointsController(LoyaltyService loyaltyService) {
        this.loyaltyService = loyaltyService;
    }

    @Override
    @GetMapping
    public PointsSummaryDto summary(@PathVariable String userId) {
        return LoyaltyAssembler.toDto(loyaltyService.getAccount(userId));
    }

    @Override
    @PostMapping("/redemptions")
    public ResponseEntity<PointsMovementDto> redeem(@PathVariable String userId,
                                                    @Valid @RequestBody RedeemBenefitRequest request) {
        return ResponseEntity.status(201)
                .body(LoyaltyAssembler.toDto(loyaltyService.redeem(userId, request.benefitId())));
    }
}
