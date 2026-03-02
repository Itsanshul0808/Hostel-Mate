package com.hostelmate.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;
import java.time.LocalDate;

@Data
public class RentalRequest {
    @NotNull
    private Long userId;

    @NotNull
    private Long rentalItemId;

    @NotNull
    private LocalDate startDate;

    @NotNull
    private LocalDate endDate;
}
