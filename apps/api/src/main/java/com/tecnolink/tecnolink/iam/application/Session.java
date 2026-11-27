package com.tecnolink.tecnolink.iam.application;

import com.tecnolink.tecnolink.iam.domain.model.enums.Role;

public record Session(String userId, String name, String email, Role role, String supplierId) {}
