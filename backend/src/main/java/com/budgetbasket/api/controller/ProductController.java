package com.budgetbasket.api.controller;

import java.util.List;
import org.springframework.web.bind.annotation.*;
import com.budgetbasket.api.model.Product;
import com.budgetbasket.api.repository.ProductRepository;
import com.budgetbasket.api.service.WalletService;

@RestController
@RequestMapping("/api/products")
@CrossOrigin(origins = "*")
public class ProductController {

    private final ProductRepository productRepository;

    public ProductController(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    @GetMapping
    public List<Product> getAllProducts() {
        return productRepository.findAll();
    }
}
