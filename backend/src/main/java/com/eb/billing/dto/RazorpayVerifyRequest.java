package com.eb.billing.dto;

import com.eb.billing.enums.PaymentMethod;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class RazorpayVerifyRequest {
    @NotNull(message = "Bill ID is required")
    private Long billId;

    @NotBlank(message = "Razorpay Order ID is required")
    private String razorpayOrderId;

    @NotBlank(message = "Razorpay Payment ID is required")
    private String razorpayPaymentId;

    private String razorpaySignature;

    private PaymentMethod paymentMethod = PaymentMethod.RAZORPAY_UPI;
}
