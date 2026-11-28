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
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.Locale;
import java.util.UUID;

@Service
public class AuthService {
    private final ClientRepository clientRepository;
    private final SupplierService supplierService;
    private final AccountRepository accountRepository;
    private final PasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    public AuthService(ClientRepository clientRepository, SupplierService supplierService,
                       AccountRepository accountRepository) {
        this.clientRepository = clientRepository;
        this.supplierService = supplierService;
        this.accountRepository = accountRepository;
    }

    public Session register(String firstName, String lastName, String email, String password, String phone, Role role,
                            String businessName, String ruc, String district, String description) {
        String id = UUID.randomUUID().toString();
        String trimmedFirstName = firstName.trim();
        String trimmedLastName = lastName.trim();
        String normalizedEmail = email.trim().toLowerCase(Locale.ROOT);
        String hashedPassword = passwordEncoder.encode(password);
        return switch (role) {
            case CLIENT -> {
                Client client = clientRepository.save(new Client(id, trimmedFirstName, trimmedLastName,
                        normalizedEmail, hashedPassword, phone, LocalDate.now(), true, null, null, null));
                yield new Session(client.getId(), client.getFirstName() + " " + client.getLastName(),
                        client.getEmail(), Role.CLIENT, null);
            }
            case SUPPLIER -> {
                Supplier supplier = supplierService.registerSupplier(id, trimmedFirstName, trimmedLastName,
                        normalizedEmail, hashedPassword, phone, businessName, ruc, district, description);
                yield new Session(id, supplier.getName(), normalizedEmail, Role.SUPPLIER, id);
            }
            default -> throw new BusinessRuleException("Only client and supplier accounts can be registered");
        };
    }

    public Session login(String email, String password) {
        return accountRepository.findByEmail(email.trim().toLowerCase(Locale.ROOT))
                .filter(account -> account.active() && passwordEncoder.matches(password, account.password()))
                .map(this::toSession)
                .orElseThrow(() -> new UnauthorizedException("Invalid email or password"));
    }

    public Session getUser(String userId) {
        return accountRepository.findById(userId)
                .map(this::toSession)
                .orElseThrow(() -> new NotFoundException("User " + userId + " not found"));
    }

    public boolean isClient(String userId) {
        return accountRepository.findById(userId)
                .map(account -> account.role() == Role.CLIENT)
                .orElse(false);
    }

    private Session toSession(Account account) {
        if (account.role() == Role.SUPPLIER) {
            return new Session(account.id(), supplierService.getSupplier(account.id()).getName(), account.email(),
                    Role.SUPPLIER, account.id());
        }
        return new Session(account.id(), account.fullName(), account.email(), account.role(), null);
    }
}
