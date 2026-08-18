package com.budgetbasket.api.service;

import java.math.BigDecimal;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.budgetbasket.api.model.*;
import com.budgetbasket.api.repository.*;

@Service
public class WalletService {
    private final WalletRepository wallets;
    private final ProductRepository products;
    private final TransactionRepository transactions;

    public WalletService(WalletRepository w, ProductRepository p, TransactionRepository t) {
        wallets = w;
        products = p;
        transactions = t;
    }

    public Wallet wallet(String userId) {
        return wallets.findByUserId(userId).orElseGet(() -> wallets.save(new Wallet(userId)));
    }

    @Transactional
    public Wallet topUp(String userId, BigDecimal amount) {
        Wallet w = wallet(userId);
        w.credit(amount);
        transactions.save(new WalletTransaction(userId, "TOP_UP", amount, "Wallet Top-up", "TopUp"));
        return wallets.save(w);
    }

    @Transactional
    public Wallet purchase(String userId, String productId, int quantity) {
        Product p = products.findById(productId).orElseThrow(() -> new IllegalArgumentException("Product not found"));
        BigDecimal total = p.getPrice().multiply(BigDecimal.valueOf(quantity));
        Wallet w = wallet(userId);
        w.debit(total);
        p.reduceStock(quantity);
        products.save(p);
        transactions.save(new WalletTransaction(userId, "PURCHASE", total, p.getName(), p.getCategory()));
        return wallets.save(w);
    }

    public List<WalletTransaction> history(String userId) {
        return transactions.findByUserIdOrderByCreatedAtDesc(userId);
    }
}
