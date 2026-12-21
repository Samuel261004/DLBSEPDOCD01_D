package ecommerce.orders;

import ecommerce.products.Product;
import ecommerce.products.ProductRepository;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class OrderService {
    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final MockPaymentService paymentService;

    public OrderService(
        OrderRepository orderRepository,
        ProductRepository productRepository,
        MockPaymentService paymentService
    ) {
        this.orderRepository = orderRepository;
        this.productRepository = productRepository;
        this.paymentService = paymentService;
    }

    @Transactional
    public OrderResponse createOrder(String customerEmail, CreateOrderRequest request) {
        Set<Long> productIds = new HashSet<>();
        if (request.items().stream().anyMatch(item -> !productIds.add(item.productId()))) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A product may only appear once per order");
        }

        List<Product> products = request.items().stream()
            .map(item -> productRepository.findById(item.productId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found")))
            .toList();

        for (int index = 0; index < request.items().size(); index++) {
            if (!products.get(index).hasStock(request.items().get(index).quantity())) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Insufficient product stock");
            }
        }

        OrderEntity order = new OrderEntity(customerEmail, paymentService.process(request.simulatePaymentFailure()));
        for (int index = 0; index < products.size(); index++) {
            Product product = products.get(index);
            int quantity = request.items().get(index).quantity();
            order.addItem(new OrderLine(product.getId(), product.getName(), product.getPrice(), quantity));
            if (order.getStatus() == OrderStatus.PAID) {
                product.removeStock(quantity);
            }
        }
        return OrderResponse.from(orderRepository.save(order));
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> findOrders(String customerEmail) {
        return orderRepository.findByCustomerEmailOrderByCreatedAtDesc(customerEmail).stream()
            .map(OrderResponse::from)
            .toList();
    }
}
