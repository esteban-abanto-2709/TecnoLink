package com.tecnolink.tecnolink.iam.infrastructure.persistence.jpa.adapters;

import com.tecnolink.tecnolink.iam.domain.model.Account;
import com.tecnolink.tecnolink.iam.domain.model.enums.Role;
import com.tecnolink.tecnolink.iam.domain.repositories.AccountRepository;
import com.tecnolink.tecnolink.iam.infrastructure.persistence.jpa.entities.AdministratorJpaEntity;
import com.tecnolink.tecnolink.iam.infrastructure.persistence.jpa.entities.ClientJpaEntity;
import com.tecnolink.tecnolink.iam.infrastructure.persistence.jpa.entities.UserJpaEntity;
import com.tecnolink.tecnolink.iam.infrastructure.persistence.jpa.repositories.UserJpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public class AccountRepositoryAdapter implements AccountRepository {

    private final UserJpaRepository jpaRepository;

    public AccountRepositoryAdapter(UserJpaRepository jpaRepository) {
        this.jpaRepository = jpaRepository;
    }

    @Override
    public Optional<Account> findByEmail(String email) {
        return jpaRepository.findByEmail(email).map(this::toAccount);
    }

    @Override
    public Optional<Account> findById(String id) {
        return jpaRepository.findById(id).map(this::toAccount);
    }

    private Account toAccount(UserJpaEntity entity) {
        Role role = switch (entity) {
            case ClientJpaEntity client -> Role.CLIENT;
            case AdministratorJpaEntity administrator -> Role.ADMIN;
            default -> Role.SUPPLIER;
        };
        return new Account(entity.getId(), entity.getEmail(), entity.getPassword(), role,
                entity.getFirstName() + " " + entity.getLastName(), entity.isActive());
    }
}
