package ecommerce.products;

import java.util.List;
import java.util.Locale;
import java.util.Optional;
import org.springframework.stereotype.Service;

@Service
public class ProductService {
    private final ProductRepository productRepository;

    public ProductService(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    public List<Product> findProducts(String search) {
        List<Product> products = productRepository.findAll();
        if (search == null || search.isBlank()) {
            return products;
        }
        String query = search.toLowerCase(Locale.ROOT);
        return products.stream()
            .filter(product -> product.getName().toLowerCase(Locale.ROOT).contains(query)
                || product.getCategory().toLowerCase(Locale.ROOT).contains(query))
            .toList();
    }

    public Optional<Product> findById(Long id) {
        return productRepository.findById(id);
    }
}
