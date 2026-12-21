package ecommerce.auth;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {
    @Mock
    private StoreUserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @InjectMocks
    private AuthService authService;

    @Test
    @DisplayName("AUTH-02 Unit: E-Mail wird normalisiert und Passwort gehasht")
    void registrationNormalizesEmailAndStoresEncodedPassword() {
        when(userRepository.existsByEmail("kunde@example.test")).thenReturn(false);
        when(passwordEncoder.encode("StrongPass1")).thenReturn("bcrypt-hash");

        AuthResponse result = authService.register(new RegisterRequest(" Kunde@Example.test ", "StrongPass1"));

        ArgumentCaptor<StoreUser> user = ArgumentCaptor.forClass(StoreUser.class);
        verify(userRepository).save(user.capture());
        assertEquals("kunde@example.test", result.email());
        assertEquals("kunde@example.test", user.getValue().getEmail());
        assertEquals("bcrypt-hash", user.getValue().getPasswordHash());
    }

    @Test
    @DisplayName("AUTH-01 Unit: Passwortregeln werden erzwungen")
    void registrationRejectsWeakPasswords() {
        assertThrows(IllegalArgumentException.class, () ->
            authService.register(new RegisterRequest("kunde@example.test", "weak"))
        );
        verifyNoInteractions(userRepository, passwordEncoder);
    }

    @Test
    @DisplayName("AUTH-07 Unit: Passwörter mit mehr als 72 UTF-8-Bytes werden abgelehnt")
    void registrationRejectsPasswordsLongerThanBcryptLimit() {
        assertThrows(IllegalArgumentException.class, () ->
            authService.register(new RegisterRequest("kunde@example.test", "Ä".repeat(37) + "Strong1"))
        );
        verifyNoInteractions(userRepository, passwordEncoder);
    }
}
