package com.budgetbasket.api.controller;

import java.util.Map;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/health")
@CrossOrigin(origins = "*")
public class HealthController {

    @GetMapping
    public Map<String, String> healthCheck() {
        return Map.of("status", "UP", "service", "budgetbasket-api");
    }
}
