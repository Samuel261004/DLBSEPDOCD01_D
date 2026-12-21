package ecommerce.orders;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import ecommerce.products.Product;
import ecommerce.products.ProductRepository;
import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

@ExtendWith(MockitoExtension.class)
class OrderServiceTest {
    @Mock
    private OrderRepository orderRepository;

    @Mock
    private ProductRepository productRepository;

    @Mock
    private MockPaymentService paymentService;

    @InjectMocks
    private OrderService orderService;

    @Test
    @DisplayName("ORDER-01 Unit: Gesamtpreis wird berechnet und Bestand reduziert")
    void createsOrderWithCorrectTotalAndDecreasesStock() {
        Product product = new Product(1L, "Urban Rucksack", "Accessoires", new BigDecimal("59.90"), 4);
        when(productRepository.findById(1L)).thenReturn(Optional.of(product));
        when(paymentService.process(false)).thenReturn(OrderStatus.PAID);
        when(orderRepository.save(any(OrderEntity.class))).thenAnswer(invocation -> invocation.getArgument(0));
        CreateOrderRequest request = new CreateOrderRequest(
            List.of(new OrderItemRequest(1L, 2)), false
        );

        OrderResponse result = orderService.createOrder("kunde@example.test", request);

        assertEquals(new BigDecimal("119.80"), result.total());
        assertEquals(OrderStatus.PAID, result.status());
        assertEquals(2, product.getStock());
        verify(orderRepository).save(any(OrderEntity.class));
    }

    @Test
    @DisplayName("ORDER-02 Unit: Bestellung mit zu geringem Bestand wird abgelehnt")
    void rejectsOrderWhenRequestedQuantityExceedsStock() {
        Product product = new Product(1L, "Minimal Watch", "Accessoires", new BigDecimal("119.00"), 0);
        when(productRepository.findById(1L)).thenReturn(Optional.of(product));
        CreateOrderRequest request = new CreateOrderRequest(
            List.of(new OrderItemRequest(1L, 1)), false
        );

        ResponseStatusException exception = assertThrows(ResponseStatusException.class, () ->
            orderService.createOrder("kunde@example.test", request)
        );

        assertEquals(HttpStatus.CONFLICT, exception.getStatusCode());
        verifyNoInteractions(paymentService, orderRepository);
    }
}
