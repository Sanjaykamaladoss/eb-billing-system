package com.eb.billing.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class RazorpayOrderRequest {
    @NotNull(message = "Bill ID is required")
    private Long billId;
}
