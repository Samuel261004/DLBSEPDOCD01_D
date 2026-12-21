package ecommerce.api;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.httpBasic;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.DisplayName;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
class StoreApiIntegrationTest {
    @Autowired
    private MockMvc mockMvc;

    @Test
    @DisplayName("PROD-03 Integration: Produkt wird über die Such-API gefunden")
    void productSearchReturnsMatchingProduct() throws Exception {
        mockMvc.perform(get("/api/products").param("search", "sneaker"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$[0].name").value("Everyday Sneaker"));
    }

    @Test
    @DisplayName("PROD-04 Integration: unbekannte Produkt-ID liefert HTTP 404")
    void unknownProductReturnsNotFound() throws Exception {
        mockMvc.perform(get("/api/products/999999"))
            .andExpect(status().isNotFound());
    }

    @Test
    @DisplayName("AUTH-03 Integration: Registrierung ermöglicht authentifizierten Zugriff")
    void registrationAllowsAuthenticatedAccessToOrders() throws Exception {
        String email = "customer-" + System.nanoTime() + "@example.test";
        register(email);

        mockMvc.perform(get("/api/auth/me").with(httpBasic(email, "StrongPass1")))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.email").value(email));

        mockMvc.perform(get("/api/orders"))
            .andExpect(status().isUnauthorized());
    }

    @Test
    @DisplayName("AUTH-04 Integration: falsches Passwort liefert HTTP 401")
    void invalidLoginReturnsUnauthorized() throws Exception {
        String email = "invalid-" + System.nanoTime() + "@example.test";
        register(email);

        mockMvc.perform(get("/api/auth/me").with(httpBasic(email, "WrongPass1")))
            .andExpect(status().isUnauthorized());
    }

    @Test
    @DisplayName("ORDER-03 Integration: erfolgreiche Bestellung wird gespeichert")
    void successfulOrderIsStoredAndCalculated() throws Exception {
        String email = "buyer-" + System.nanoTime() + "@example.test";
        register(email);
        String body = """
            {"items":[{"productId":1,"quantity":2}],"simulatePaymentFailure":false}
            """;

        mockMvc.perform(post("/api/orders")
                .with(httpBasic(email, "StrongPass1"))
                .contentType(MediaType.APPLICATION_JSON)
                .content(body))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.status").value("PAID"))
            .andExpect(jsonPath("$.total").value(119.80))
            .andExpect(jsonPath("$.items[0].quantity").value(2));

        mockMvc.perform(get("/api/orders").with(httpBasic(email, "StrongPass1")))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$[0].status").value("PAID"));
    }

    @Test
    @DisplayName("ORDER-04 Integration: Mock-Zahlungsfehler markiert Bestellung nicht als bezahlt")
    void failedMockPaymentDoesNotMarkOrderAsPaid() throws Exception {
        String email = "payment-" + System.nanoTime() + "@example.test";
        register(email);
        String body = """
            {"items":[{"productId":1,"quantity":1}],"simulatePaymentFailure":true}
            """;

        mockMvc.perform(post("/api/orders")
                .with(httpBasic(email, "StrongPass1"))
                .contentType(MediaType.APPLICATION_JSON)
                .content(body))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.status").value("PAYMENT_FAILED"));
    }

    @Test
    @DisplayName("ORDER-07 Integration: doppelte Produktpositionen werden abgelehnt")
    void duplicateProductLinesAreRejected() throws Exception {
        String email = "duplicate-" + System.nanoTime() + "@example.test";
        register(email);
        String body = """
            {"items":[{"productId":1,"quantity":1},{"productId":1,"quantity":1}],"simulatePaymentFailure":false}
            """;

        mockMvc.perform(post("/api/orders")
                .with(httpBasic(email, "StrongPass1"))
                .contentType(MediaType.APPLICATION_JSON)
                .content(body))
            .andExpect(status().isBadRequest());
    }

    private void register(String email) throws Exception {
        String body = """
            {"email":"%s","password":"StrongPass1"}
            """.formatted(email);
        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(body))
            .andExpect(status().isCreated());
    }
}
