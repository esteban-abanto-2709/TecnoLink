package com.tecnolink.tecnolink.iam.interfaces.rest;

import com.tecnolink.tecnolink.iam.application.AuthService;
import com.tecnolink.tecnolink.iam.application.Session;
import com.tecnolink.tecnolink.iam.interfaces.rest.documentation.UserApi;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/users")
public class UserController implements UserApi {
    private final AuthService authService;

    public UserController(AuthService authService) {
        this.authService = authService;
    }

    @Override
    @GetMapping("/{userId}")
    public ResponseEntity<Session> get(@PathVariable String userId) {
        return ResponseEntity.ok(authService.getUser(userId));
    }
}
