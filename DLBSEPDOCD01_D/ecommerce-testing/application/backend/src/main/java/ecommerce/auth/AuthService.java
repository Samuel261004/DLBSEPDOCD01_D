package ecommerce.auth;

import java.nio.charset.StandardCharsets;
import java.util.Locale;
import java.util.regex.Pattern;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {
    private static final Pattern VALID_PASSWORD =
        Pattern.compile("^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d).{8,}$");

    private final StoreUserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public AuthService(StoreUserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public AuthResponse register(RegisterRequest request) {
        if (request.password().getBytes(StandardCharsets.UTF_8).length > 72
            || !VALID_PASSWORD.matcher(request.password()).matches()) {
            throw new IllegalArgumentException(
                "Das Passwort muss mindestens 8 Zeichen, höchstens 72 UTF-8-Bytes, einen Großbuchstaben, einen Kleinbuchstaben und eine Zahl enthalten."
            );
        }

        String email = request.email().trim().toLowerCase(Locale.ROOT);
        if (userRepository.existsByEmail(email)) {
            throw new IllegalStateException("Für diese E-Mail-Adresse besteht bereits ein Konto.");
        }
        userRepository.save(new StoreUser(email, passwordEncoder.encode(request.password())));
        return new AuthResponse(email);
    }
}
