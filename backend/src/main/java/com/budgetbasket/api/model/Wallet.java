package com.budgetbasket.api.model;
import java.math.BigDecimal;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
@Document("wallets") public class Wallet {
 @Id private String id; private String userId; private BigDecimal balance = BigDecimal.ZERO;
 public Wallet() {} public Wallet(String userId) { this.userId=userId; }
 public void credit(BigDecimal amount) { balance=balance.add(amount); }
 public void debit(BigDecimal amount) { if (balance.compareTo(amount)<0) throw new IllegalStateException("Insufficient wallet balance"); balance=balance.subtract(amount); }
 public String getId(){return id;} public String getUserId(){return userId;} public BigDecimal getBalance(){return balance;}
}
