package ecommerce.orders;

import org.springframework.stereotype.Service;

@Service
public class MockPaymentService {
    public OrderStatus process(boolean simulateFailure) {
        return simulateFailure ? OrderStatus.PAYMENT_FAILED : OrderStatus.PAID;
    }
}
