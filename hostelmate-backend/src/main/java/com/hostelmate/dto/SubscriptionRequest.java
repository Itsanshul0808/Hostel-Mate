package com.hostelmate.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;
import java.time.LocalDate;

@Data
public class SubscriptionRequest {
    @NotNull
    private Long userId;

    @NotNull
    private Long messPlanId;

    @NotNull
    private LocalDate startDate;

    @NotNull
    private LocalDate endDate;
}
