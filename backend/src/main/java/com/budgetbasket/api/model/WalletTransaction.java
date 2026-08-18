package com.budgetbasket.api.model;

import java.math.BigDecimal;
import java.time.Instant;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document("wallet_transactions")
public class WalletTransaction {
    @Id
    private String id;
    private String userId;
    private String type;
    private BigDecimal amount;
    private String reference;
    private String category;
    private Instant createdAt = Instant.now();

    public WalletTransaction() {}

    public WalletTransaction(String userId, String type, BigDecimal amount, String reference) {
        this.userId = userId;
        this.type = type;
        this.amount = amount;
        this.reference = reference;
        this.category = "General";
    }

    public WalletTransaction(String userId, String type, BigDecimal amount, String reference, String category) {
        this.userId = userId;
        this.type = type;
        this.amount = amount;
        this.reference = reference;
        this.category = category != null ? category : "General";
    }

    public String getId() { return id; }
    public String getUserId() { return userId; }
    public String getType() { return type; }
    public BigDecimal getAmount() { return amount; }
    public String getReference() { return reference; }
    public String getCategory() { return category; }
    public Instant getCreatedAt() { return createdAt; }
}
