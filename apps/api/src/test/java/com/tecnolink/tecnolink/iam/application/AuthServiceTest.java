package com.tecnolink.tecnolink.iam.application;

import com.tecnolink.tecnolink.iam.domain.model.Account;
import com.tecnolink.tecnolink.iam.domain.model.aggregates.Client;
import com.tecnolink.tecnolink.iam.domain.model.enums.Role;
import com.tecnolink.tecnolink.iam.domain.repositories.AccountRepository;
import com.tecnolink.tecnolink.iam.domain.repositories.ClientRepository;
import com.tecnolink.tecnolink.shared.domain.exceptions.BusinessRuleException;
import com.tecnolink.tecnolink.shared.domain.exceptions.NotFoundException;
import com.tecnolink.tecnolink.shared.domain.exceptions.UnauthorizedException;
import com.tecnolink.tecnolink.suppliers.application.SupplierService;
import com.tecnolink.tecnolink.suppliers.domain.model.aggregates.Supplier;
import com.tecnolink.tecnolink.suppliers.domain.model.enums.SupplierStatus;
import com.tecnolink.tecnolink.suppliers.domain.repositories.SupplierRepository;
import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatExceptionOfType;

class AuthServiceTest {
    private final Map<String, Client> saved = new HashMap<>();
    private final Map<String, Supplier> savedSuppliers = new HashMap<>();
    private final Map<String, Account> accounts = new HashMap<>();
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
    }, new SupplierService(new SupplierRepository() {
        @Override
        public List<Supplier> findAll() {
            return List.copyOf(savedSuppliers.values());
        }

        @Override
        public Optional<Supplier> findById(String id) {
            return Optional.ofNullable(savedSuppliers.get(id));
        }

        @Override
        public Supplier save(Supplier supplier) {
            savedSuppliers.put(supplier.getId(), supplier);
            return supplier;
        }
    }, null), new AccountRepository() {
        @Override
        public Optional<Account> findByEmail(String email) {
            return Optional.ofNullable(accounts.get(email));
        }

        @Override
        public Optional<Account> findById(String id) {
            return accounts.values().stream().filter(account -> account.id().equals(id)).findFirst();
        }
    });

    private Session register(Role role) {
        return register(role, null, null);
    }

    private Session register(Role role, String businessName, String ruc) {
        return service.register("Nombre", "Apellido", " Ana@Example.COM ", "secret-password", null, role,
                businessName, ruc, null, null);
    }

    private void storeAccount(String id, Role role, boolean active) {
        accounts.put("ana@example.com", new Account(id, "ana@example.com",
                new BCryptPasswordEncoder().encode("secret-password"), role, "Nombre Apellido", active));
    }

    private void assertLoginRejected(String email, String password) {
        assertThatExceptionOfType(UnauthorizedException.class)
                .isThrownBy(() -> service.login(email, password))
                .withMessage("Invalid email or password");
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
    void doesNotRegisterAdmins() {
        assertThatExceptionOfType(BusinessRuleException.class).isThrownBy(() -> register(Role.ADMIN));
        assertThat(saved).isEmpty();
        assertThat(savedSuppliers).isEmpty();
    }

    @Test
    void registersAPendingSupplier() {
        Session session = register(Role.SUPPLIER, "TechNova SAC", "20123456789");
        Supplier supplier = savedSuppliers.get(session.userId());

        assertThat(session.role()).isEqualTo(Role.SUPPLIER);
        assertThat(session.name()).isEqualTo("TechNova SAC");
        assertThat(session.supplierId()).isEqualTo(session.userId());
        assertThat(supplier.getStatus()).isEqualTo(SupplierStatus.PENDING);
        assertThat(supplier.isActive()).isTrue();
        assertThat(new BCryptPasswordEncoder().matches("secret-password", supplier.getPassword())).isTrue();
    }

    @Test
    void requiresABusinessNameForSuppliers() {
        assertThatExceptionOfType(BusinessRuleException.class)
                .isThrownBy(() -> register(Role.SUPPLIER, null, "20123456789"));
        assertThat(savedSuppliers).isEmpty();
    }

    @Test
    void signsInAClient() {
        storeAccount("client-id", Role.CLIENT, true);

        Session session = service.login("ana@example.com", "secret-password");

        assertThat(session).isEqualTo(
                new Session("client-id", "Nombre Apellido", "ana@example.com", Role.CLIENT, null));
    }

    @Test
    void normalizesTheEmailOnLogin() {
        storeAccount("client-id", Role.CLIENT, true);

        assertThat(service.login(" ANA@Example.com ", "secret-password").userId()).isEqualTo("client-id");
    }

    @Test
    void rejectsAWrongPassword() {
        storeAccount("client-id", Role.CLIENT, true);

        assertLoginRejected("ana@example.com", "wrong-password");
    }

    @Test
    void rejectsAnUnknownEmail() {
        assertLoginRejected("nobody@example.com", "secret-password");
    }

    @Test
    void rejectsAnInactiveAccount() {
        storeAccount("client-id", Role.CLIENT, false);

        assertLoginRejected("ana@example.com", "secret-password");
    }

    @Test
    void signsInASupplierWithItsBusinessName() {
        String id = register(Role.SUPPLIER, "TechNova SAC", "20123456789").userId();
        storeAccount(id, Role.SUPPLIER, true);

        Session session = service.login("ana@example.com", "secret-password");

        assertThat(session).isEqualTo(new Session(id, "TechNova SAC", "ana@example.com", Role.SUPPLIER, id));
    }

    @Test
    void readsAClientById() {
        storeAccount("client-id", Role.CLIENT, true);

        assertThat(service.getUser("client-id")).isEqualTo(
                new Session("client-id", "Nombre Apellido", "ana@example.com", Role.CLIENT, null));
    }

    @Test
    void readsASupplierByIdWithItsBusinessName() {
        String id = register(Role.SUPPLIER, "TechNova SAC", "20123456789").userId();
        storeAccount(id, Role.SUPPLIER, true);

        assertThat(service.getUser(id))
                .isEqualTo(new Session(id, "TechNova SAC", "ana@example.com", Role.SUPPLIER, id));
    }

    @Test
    void failsOnAnUnknownUserId() {
        assertThatExceptionOfType(NotFoundException.class)
                .isThrownBy(() -> service.getUser("missing"))
                .withMessage("User missing not found");
    }

    @Test
    void recognizesAClient() {
        storeAccount("client-id", Role.CLIENT, true);

        assertThat(service.isClient("client-id")).isTrue();
    }

    @Test
    void doesNotTakeASupplierForAClient() {
        storeAccount("supplier-id", Role.SUPPLIER, true);

        assertThat(service.isClient("supplier-id")).isFalse();
    }

    @Test
    void doesNotTakeAnUnknownIdForAClient() {
        assertThat(service.isClient("missing")).isFalse();
    }
}
