package com.budgetbasket.api.dto; import jakarta.validation.constraints.*; import java.math.BigDecimal;
public final class WalletRequests { private WalletRequests(){} public record TopUp(@NotBlank String userId,@DecimalMin("1.00") BigDecimal amount){} public record Purchase(@NotBlank String userId,@NotBlank String productId,@Min(1) int quantity){} }
