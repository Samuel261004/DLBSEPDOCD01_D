package ecommerce.auth;

import static org.junit.jupiter.api.Assertions.assertEquals;

import io.micrometer.core.instrument.simple.SimpleMeterRegistry;
import org.junit.jupiter.api.Test;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.authentication.event.AuthenticationFailureBadCredentialsEvent;

class AuthenticationAuditListenerTest {
    @Test
    void failedAuthenticationIncrementsAnUnlabelledCounter() {
        SimpleMeterRegistry meterRegistry = new SimpleMeterRegistry();
        AuthenticationAuditListener listener = new AuthenticationAuditListener(meterRegistry);
        AuthenticationFailureBadCredentialsEvent event = new AuthenticationFailureBadCredentialsEvent(
            new UsernamePasswordAuthenticationToken("customer@example.test", "invalid"),
            new BadCredentialsException("Bad credentials")
        );

        listener.onAuthenticationFailure(event);

        var counter = meterRegistry.find("security.authentication.failures").counter();
        assertEquals(1.0, counter.count());
        assertEquals(0, counter.getId().getTags().size());
    }
}
