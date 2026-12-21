package ecommerce.products;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.when;

import java.math.BigDecimal;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class ProductServiceTest {
    @Mock
    private ProductRepository productRepository;

    @InjectMocks
    private ProductService productService;

    @Test
    @DisplayName("PROD-01 Unit: Produktsuche ignoriert Groß-/Kleinschreibung")
    void searchMatchesProductNamesWithoutCaseSensitivity() {
        when(productRepository.findAll()).thenReturn(List.of(
            new Product(1L, "Urban Rucksack", "Accessoires", new BigDecimal("59.90"), 12),
            new Product(2L, "Everyday Sneaker", "Schuhe", new BigDecimal("89.00"), 7)
        ));

        List<Product> result = productService.findProducts("RUCKSACK");

        assertEquals(1, result.size());
        assertEquals("Urban Rucksack", result.getFirst().getName());
    }

    @Test
    @DisplayName("PROD-02 Unit: Leere Suche liefert alle Produkte")
    void blankSearchReturnsAllProducts() {
        List<Product> products = List.of(
            new Product(1L, "Urban Rucksack", "Accessoires", new BigDecimal("59.90"), 12)
        );
        when(productRepository.findAll()).thenReturn(products);

        assertEquals(products, productService.findProducts(" "));
    }
}
