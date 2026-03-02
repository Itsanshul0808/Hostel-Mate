package com.hostelmate.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;
import java.math.BigDecimal;

@Data
public class PaymentRequest {
    @NotNull
    private Long userId;

    @NotNull
    private BigDecimal amount;

    private String description;

    private String paymentMethod = "ONLINE";
}
