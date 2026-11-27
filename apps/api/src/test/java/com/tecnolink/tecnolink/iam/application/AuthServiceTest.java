package com.tecnolink.tecnolink.iam.application;

import com.tecnolink.tecnolink.iam.domain.model.aggregates.Client;
import com.tecnolink.tecnolink.iam.domain.model.enums.Role;
import com.tecnolink.tecnolink.iam.domain.repositories.ClientRepository;
import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatIllegalArgumentException;

class AuthServiceTest {
    private final Map<String, Client> saved = new HashMap<>();
    private final AuthService service = new AuthService(new ClientRepository() {
        @Override
        public Optional<Client> findById(String id) {
            return Optional.ofNullable(saved.get(id));
        }

        @Override
        public Client save(Client client) {
            saved.put(client.getId(), client);
            return client;
        }
    });

    private Session register(Role role) {
        return service.register("Nombre", "Apellido", " Ana@Example.COM ", "secret-password", null, role);
    }

    @Test
    void storesTheHashedPasswordAndTheNormalizedEmail() {
        Client client = saved.get(register(Role.CLIENT).userId());

        assertThat(client.getPassword()).isNotEqualTo("secret-password");
        assertThat(new BCryptPasswordEncoder().matches("secret-password", client.getPassword())).isTrue();
        assertThat(client.getEmail()).isEqualTo("ana@example.com");
    }

    @Test
    void returnsAClientSession() {
        Session session = register(Role.CLIENT);

        assertThat(session.role()).isEqualTo(Role.CLIENT);
        assertThat(session.name()).isEqualTo("Nombre Apellido");
        assertThat(session.email()).isEqualTo("ana@example.com");
        assertThat(session.supplierId()).isNull();
    }

    @Test
    void onlyRegistersClients() {
        assertThatIllegalArgumentException().isThrownBy(() -> register(Role.SUPPLIER));
        assertThat(saved).isEmpty();
    }
}
