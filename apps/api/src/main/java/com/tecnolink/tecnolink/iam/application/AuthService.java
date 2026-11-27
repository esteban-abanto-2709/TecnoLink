package com.tecnolink.tecnolink.iam.application;

import com.tecnolink.tecnolink.iam.domain.model.aggregates.Client;
import com.tecnolink.tecnolink.iam.domain.model.enums.Role;
import com.tecnolink.tecnolink.iam.domain.repositories.ClientRepository;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.Locale;
import java.util.UUID;

@Service
public class AuthService {
    private final ClientRepository clientRepository;
    private final PasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    public AuthService(ClientRepository clientRepository) {
        this.clientRepository = clientRepository;
    }

    public Session register(String firstName, String lastName, String email, String password, String phone, Role role) {
        if (role != Role.CLIENT) {
            throw new IllegalArgumentException("Only client accounts can be registered");
        }
        Client client = clientRepository.save(new Client(UUID.randomUUID().toString(), firstName.trim(),
                lastName.trim(), email.trim().toLowerCase(Locale.ROOT), passwordEncoder.encode(password), phone,
                LocalDate.now(), true, null, null, null));
        return new Session(client.getId(), client.getFirstName() + " " + client.getLastName(), client.getEmail(),
                Role.CLIENT, null);
    }
}
