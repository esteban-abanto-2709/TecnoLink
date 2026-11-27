package com.tecnolink.tecnolink.iam.domain.repositories;

import com.tecnolink.tecnolink.iam.domain.model.Account;

import java.util.Optional;

public interface AccountRepository {
    Optional<Account> findByEmail(String email);
    Optional<Account> findById(String id);
}
