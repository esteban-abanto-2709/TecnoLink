package com.tecnolink.tecnolink.iam.domain.model;

import com.tecnolink.tecnolink.iam.domain.model.enums.Role;

public record Account(String id, String email, String password, Role role, String fullName, boolean active) {}
