package com.eb.billing.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RazorpayOrderResponse {
    private String orderId;
    private Double amount; // In rupees
    private Long amountInPaise; // In paise for Razorpay Checkout
    private String currency;
    private Long billId;
    private String billNumber;
    private String customerName;
    private String customerEmail;
    private String customerPhone;
    private String razorpayKeyId;
    private boolean mockMode;
}
