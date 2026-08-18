package com.budgetbasket.api.controller;

import jakarta.validation.Valid;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import com.budgetbasket.api.dto.WalletRequests.*;
import com.budgetbasket.api.model.Wallet;
import com.budgetbasket.api.service.WalletService;

@RestController
@RequestMapping("/api/wallet")
@CrossOrigin(origins = "*")
public class WalletController {

    private final WalletService service;

    public WalletController(WalletService s) {
        this.service = s;
    }

    @GetMapping("/{userId}")
    public Wallet get(@PathVariable String userId) {
        return service.wallet(userId);
    }

    @GetMapping("/{userId}/transactions")
    public Object history(@PathVariable String userId) {
        return service.history(userId);
    }

    @PostMapping("/top-up")
    public Wallet topUp(@Valid @RequestBody TopUp request) {
        return service.topUp(request.userId(), request.amount());
    }

    @PostMapping("/purchase")
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, Object> purchase(@Valid @RequestBody Purchase request) {
        Wallet wallet = service.purchase(request.userId(), request.productId(), request.quantity());
        return Map.of("message", "Purchase complete.", "wallet", wallet);
    }
}
