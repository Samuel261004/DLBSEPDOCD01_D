package ecommerce.auth;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import io.micrometer.core.instrument.Counter;
import io.micrometer.core.instrument.MeterRegistry;
import org.springframework.context.event.EventListener;
import org.springframework.security.authentication.event.AbstractAuthenticationFailureEvent;
import org.springframework.stereotype.Component;

@Component
public class AuthenticationAuditListener {
    private static final Logger LOGGER = LoggerFactory.getLogger(AuthenticationAuditListener.class);
    private final Counter authenticationFailures;

    public AuthenticationAuditListener(MeterRegistry meterRegistry) {
        authenticationFailures = Counter.builder("security.authentication.failures")
            .description("Failed authentication attempts.")
            .register(meterRegistry);
    }

    @EventListener
    public void onAuthenticationFailure(AbstractAuthenticationFailureEvent event) {
        authenticationFailures.increment();
        LOGGER.warn("security_event=authentication_failure cause={}",
            event.getException().getClass().getSimpleName());
    }
}
