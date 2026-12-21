package ecommerce.orders;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public record OrderResponse(
    Long id,
    String customerEmail,
    OrderStatus status,
    BigDecimal total,
    Instant createdAt,
    List<OrderItemResponse> items
) {
    static OrderResponse from(OrderEntity order) {
        return new OrderResponse(
            order.getId(),
            order.getCustomerEmail(),
            order.getStatus(),
            order.getTotal(),
            order.getCreatedAt(),
            order.getItems().stream().map(OrderItemResponse::from).toList()
        );
    }
}
