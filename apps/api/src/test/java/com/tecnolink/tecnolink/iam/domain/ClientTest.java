package com.tecnolink.tecnolink.iam.domain;

import com.tecnolink.tecnolink.iam.domain.model.aggregates.Client;
import com.tecnolink.tecnolink.shared.domain.exceptions.BusinessRuleException;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatExceptionOfType;

class ClientTest {
    private static Client client(String dni) {
        return new Client("id", "Ana", "Diaz", "ana@example.com", "password", null,
                LocalDate.of(2026, 11, 27), true, dni, null, null);
    }

    @Test
    void doesNotRequireDniAddressOrRegion() {
        Client client = client(null);

        assertThat(client.getDni()).isNull();
        assertThat(client.getAddress()).isNull();
        assertThat(client.getRegion()).isNull();
    }

    @Test
    void rejectsADniWithoutEightDigits() {
        assertThatExceptionOfType(BusinessRuleException.class).isThrownBy(() -> client("123"));
    }

    @Test
    void acceptsAnEightDigitDni() {
        assertThat(client("12345678").getDni()).isEqualTo("12345678");
    }
}
