package ecommerce.auth;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface StoreUserRepository extends JpaRepository<StoreUser, Long> {
    Optional<StoreUser> findByEmail(String email);
    boolean existsByEmail(String email);
}
