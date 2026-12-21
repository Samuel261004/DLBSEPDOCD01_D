package ecommerce.orders;

import java.math.BigDecimal;

public record OrderItemResponse(
    Long productId,
    String productName,
    BigDecimal unitPrice,
    int quantity,
    BigDecimal lineTotal
) {
    static OrderItemResponse from(OrderLine item) {
        return new OrderItemResponse(
            item.getProductId(), item.getProductName(), item.getUnitPrice(), item.getQuantity(), item.getLineTotal()
        );
    }
}
