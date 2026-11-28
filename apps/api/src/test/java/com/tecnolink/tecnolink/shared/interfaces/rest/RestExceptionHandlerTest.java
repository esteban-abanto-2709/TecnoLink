package com.tecnolink.tecnolink.shared.interfaces.rest;

import com.tecnolink.tecnolink.shared.domain.exceptions.BusinessRuleException;
import com.tecnolink.tecnolink.shared.domain.exceptions.ConflictException;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.web.servlet.resource.NoResourceFoundException;

import static org.assertj.core.api.Assertions.assertThat;

class RestExceptionHandlerTest {
    private final RestExceptionHandler handler = new RestExceptionHandler();

    private static void assertError(ResponseEntity<ApiError> response, int status, String error) {
        assertThat(response.getStatusCode().value()).isEqualTo(status);
        assertThat(response.getBody()).isEqualTo(ApiError.of(error));
    }

    @Test
    void hidesTheDetailOfUnexpectedErrors() {
        assertError(handler.handleUnexpected(new IllegalStateException("internal detail")), 500, "Unexpected error");
        assertError(handler.handleUnexpected(new IllegalArgumentException("x")), 500, "Unexpected error");
    }

    @Test
    void answers400ToABusinessRule() {
        assertError(handler.handleBusinessRule(new BusinessRuleException("regla")), 400, "regla");
    }

    @Test
    void answers409ToAConflict() {
        assertError(handler.handleConflict(new ConflictException("conflicto")), 409, "conflicto");
    }

    @Test
    void keepsTheStatusOfSpringErrors() {
        NoResourceFoundException ex = new NoResourceFoundException(HttpMethod.GET, "/nope", "/nope");

        assertError(handler.handleUnexpected(ex), 404, "No static resource /nope.");
    }
}
