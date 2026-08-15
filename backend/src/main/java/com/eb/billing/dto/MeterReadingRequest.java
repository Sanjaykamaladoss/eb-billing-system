package com.eb.billing.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import lombok.Data;

import java.time.LocalDate;

@Data
public class MeterReadingRequest {

    @NotNull(message = "Meter ID is required")
    private Long meterId;

    @NotNull(message = "Current reading value is required")
    @PositiveOrZero(message = "Reading must be positive or zero")
    private Double currentReading;

    private LocalDate readingDate = LocalDate.now();

    @NotBlank(message = "Billing month is required (e.g. 2026-08)")
    private String billingMonth;

    private String notes;

    private boolean autoGenerateBill = true;
}
