package com.budgetbasket.api.config;

import java.math.BigDecimal;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import com.budgetbasket.api.model.Product;
import com.budgetbasket.api.repository.ProductRepository;

@Component
public class DataSeeder implements CommandLineRunner {

    private final ProductRepository productRepository;

    public DataSeeder(@Autowired(required = false) ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    @Override
    public void run(String... args) {
        if (productRepository != null) {
            try {
                if (productRepository.count() == 0) {
                    List<Product> defaultProducts = List.of(
                        new Product("Organic Milk (1L)", "Dairy", new BigDecimal("65.00"), 50),
                        new Product("Whole Wheat Bread", "Bakery", new BigDecimal("45.00"), 40),
                        new Product("Fresh Farm Eggs (6 Pack)", "Dairy", new BigDecimal("55.00"), 35),
                        new Product("Robusta Coffee Beans (250g)", "Beverages", new BigDecimal("220.00"), 25),
                        new Product("Organic Apples (1kg)", "Fruits & Vegetables", new BigDecimal("180.00"), 30),
                        new Product("Basmati Rice (5kg)", "Grains", new BigDecimal("450.00"), 20),
                        new Product("Extra Virgin Olive Oil (500ml)", "Pantry", new BigDecimal("390.00"), 15),
                        new Product("Dark Chocolate Bar (100g)", "Snacks", new BigDecimal("120.00"), 45)
                    );
                    productRepository.saveAll(defaultProducts);
                }
            } catch (Exception e) {
                System.err.println("DataSeeder: Skipped DB seeding (" + e.getMessage() + ")");
            }
        }
    }
}
