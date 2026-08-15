package com.eb.billing.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDate;

@Data
public class BillGenerationRequest {
    @NotNull(message = "Meter ID is required")
    private Long meterId;

    @NotBlank(message = "Billing month is required (e.g. 2026-08)")
    private String billingMonth;

    private LocalDate dueDate;
}
