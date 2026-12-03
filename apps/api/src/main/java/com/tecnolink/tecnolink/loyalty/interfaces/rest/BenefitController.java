package com.tecnolink.tecnolink.loyalty.interfaces.rest;

import com.tecnolink.tecnolink.loyalty.application.LoyaltyService;
import com.tecnolink.tecnolink.loyalty.application.assemblers.LoyaltyAssembler;
import com.tecnolink.tecnolink.loyalty.application.dtos.BenefitDto;
import com.tecnolink.tecnolink.loyalty.interfaces.rest.documentation.BenefitApi;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/benefits")
public class BenefitController implements BenefitApi {

    private final LoyaltyService loyaltyService;

    public BenefitController(LoyaltyService loyaltyService) {
        this.loyaltyService = loyaltyService;
    }

    @Override
    @GetMapping
    public List<BenefitDto> all() {
        return loyaltyService.getBenefits().stream().map(LoyaltyAssembler::toDto).toList();
    }
}
