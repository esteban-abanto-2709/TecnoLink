package com.tecnolink.tecnolink.loyalty.application;

import com.tecnolink.tecnolink.iam.application.AuthService;
import com.tecnolink.tecnolink.loyalty.domain.model.aggregates.Benefit;
import com.tecnolink.tecnolink.loyalty.domain.model.aggregates.PointsAccount;
import com.tecnolink.tecnolink.loyalty.domain.model.aggregates.PointsMovement;
import com.tecnolink.tecnolink.loyalty.domain.repositories.BenefitRepository;
import com.tecnolink.tecnolink.loyalty.domain.repositories.PointsMovementRepository;
import com.tecnolink.tecnolink.shared.domain.exceptions.NotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
public class LoyaltyService {

    private final BenefitRepository benefitRepository;
    private final PointsMovementRepository movementRepository;

    private final AuthService authService;

    public LoyaltyService(BenefitRepository benefitRepository, PointsMovementRepository movementRepository,
                          AuthService authService) {
        this.benefitRepository = benefitRepository;
        this.movementRepository = movementRepository;
        this.authService = authService;
    }

    public List<Benefit> getBenefits() {
        return benefitRepository.findAll();
    }

    public PointsAccount getAccount(String userId) {
        requireClient(userId);
        return new PointsAccount(userId, movementRepository.findByUserId(userId));
    }

    @Transactional
    public PointsMovement redeem(String userId, String benefitId) {
        requireClient(userId);
        Benefit benefit = benefitRepository.findById(benefitId)
                .orElseThrow(() -> new NotFoundException("Benefit " + benefitId + " not found"));
        PointsAccount account = getAccount(userId);
        return movementRepository.save(account.redeem(benefit, movementRepository.nextId(), LocalDate.now()));
    }

    public PointsMovement awardPoints(String userId, int points, String description) {
        requireClient(userId);
        return movementRepository.save(
                PointsMovement.earn(movementRepository.nextId(), userId, LocalDate.now(), description, points));
    }

    private void requireClient(String userId) {
        if (!authService.isClient(userId)) {
            throw new NotFoundException("Client " + userId + " not found");
        }
    }
}
