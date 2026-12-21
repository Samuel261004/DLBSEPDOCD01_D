package ecommerce.config;

import ecommerce.products.Product;
import ecommerce.products.ProductRepository;
import java.math.BigDecimal;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class DemoDataConfiguration {
    @Bean
    CommandLineRunner seedProducts(ProductRepository productRepository) {
        return args -> {
            if (productRepository.count() == 0) {
                productRepository.save(new Product(null, "Urban Rucksack", "Accessoires", new BigDecimal("59.90"), 12));
                productRepository.save(new Product(null, "Everyday Sneaker", "Schuhe", new BigDecimal("89.00"), 7));
                productRepository.save(new Product(null, "Minimal Watch", "Accessoires", new BigDecimal("119.00"), 0));
            }
        };
    }
}
