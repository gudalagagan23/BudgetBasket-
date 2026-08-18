package com.budgetbasket.api.controller;

import java.util.Map;
import org.springframework.web.bind.annotation.*;

@RestController
@CrossOrigin(origins = "*")
public class HealthController {

    @GetMapping({"/", "/health", "/api/health"})
    public Map<String, String> healthCheck() {
        return Map.of("status", "UP", "service", "budgetbasket-api", "message", "BudgetBasket API is running");
    }
}
