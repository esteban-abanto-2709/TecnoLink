package com.tecnolink.tecnolink.iam.interfaces.rest;

import com.tecnolink.tecnolink.iam.application.AuthService;
import com.tecnolink.tecnolink.iam.application.Session;
import com.tecnolink.tecnolink.iam.interfaces.rest.documentation.AuthApi;
import com.tecnolink.tecnolink.iam.interfaces.rest.resources.LoginRequest;
import com.tecnolink.tecnolink.iam.interfaces.rest.resources.RegisterRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController implements AuthApi {
    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @Override
    @PostMapping("/register")
    public ResponseEntity<Session> register(@Valid @RequestBody RegisterRequest r) {
        return ResponseEntity.status(HttpStatus.CREATED).body(authService.register(
                r.firstName(), r.lastName(), r.email(), r.password(), r.phone(), r.role(),
                r.businessName(), r.ruc(), r.district(), r.description()));
    }

    @Override
    @PostMapping("/login")
    public ResponseEntity<Session> login(@Valid @RequestBody LoginRequest r) {
        return ResponseEntity.ok(authService.login(r.email(), r.password()));
    }
}
