package com.budgetbasket.api.service;

import java.math.BigDecimal;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.budgetbasket.api.model.*;
import com.budgetbasket.api.repository.*;

@Service
public class WalletService {
    private final WalletRepository wallets;
    private final ProductRepository products;
    private final TransactionRepository transactions;

    private final Map<String, Wallet> memWallets = new ConcurrentHashMap<>();
    private final Map<String, Product> memProducts = new ConcurrentHashMap<>();
    private final List<WalletTransaction> memTransactions = Collections.synchronizedList(new ArrayList<>());

    public WalletService(@Autowired(required = false) WalletRepository w,
                         @Autowired(required = false) ProductRepository p,
                         @Autowired(required = false) TransactionRepository t) {
        this.wallets = w;
        this.products = p;
        this.transactions = t;
    }

    public Wallet wallet(String userId) {
        if (wallets != null) {
            try {
                return wallets.findByUserId(userId).orElseGet(() -> {
                    Wallet newW = new Wallet(userId);
                    try { return wallets.save(newW); } catch (Exception e) { return saveMemWallet(newW); }
                });
            } catch (Exception ignored) {}
        }
        return memWallets.computeIfAbsent(userId, Wallet::new);
    }

    public Wallet topUp(String userId, BigDecimal amount) {
        Wallet w = wallet(userId);
        w.credit(amount);
        WalletTransaction tx = new WalletTransaction(userId, "TOP_UP", amount, "Wallet Top-up", "TopUp");

        if (wallets != null && transactions != null) {
            try {
                transactions.save(tx);
                return wallets.save(w);
            } catch (Exception ignored) {}
        }
        memTransactions.add(0, tx);
        return saveMemWallet(w);
    }

    public Wallet purchase(String userId, String productId, int quantity) {
        Product p = getProduct(productId);
        BigDecimal total = p.getPrice().multiply(BigDecimal.valueOf(quantity));
        Wallet w = wallet(userId);
        w.debit(total);
        p.reduceStock(quantity);

        WalletTransaction tx = new WalletTransaction(userId, "PURCHASE", total, p.getName(), p.getCategory());

        if (products != null && transactions != null && wallets != null) {
            try {
                products.save(p);
                transactions.save(tx);
                return wallets.save(w);
            } catch (Exception ignored) {}
        }

        memProducts.put(p.getId(), p);
        memTransactions.add(0, tx);
        return saveMemWallet(w);
    }

    public List<WalletTransaction> history(String userId) {
        if (transactions != null) {
            try {
                List<WalletTransaction> list = transactions.findByUserIdOrderByCreatedAtDesc(userId);
                if (list != null && !list.isEmpty()) return list;
            } catch (Exception ignored) {}
        }

        return memTransactions.stream()
                .filter(x -> userId.equals(x.getUserId()))
                .toList();
    }

    private Product getProduct(String id) {
        if (products != null) {
            try {
                Optional<Product> p = products.findById(id);
                if (p.isPresent()) return p.get();
            } catch (Exception ignored) {}
        }

        Product mem = memProducts.get(id);
        if (mem != null) return mem;
        throw new IllegalArgumentException("Product not found");
    }

    private Wallet saveMemWallet(Wallet w) {
        memWallets.put(w.getUserId(), w);
        return w;
    }
}
