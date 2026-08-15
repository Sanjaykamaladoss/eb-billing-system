package com.eb.billing.service;

import com.eb.billing.dto.RazorpayOrderResponse;
import com.eb.billing.dto.RazorpayVerifyRequest;
import com.eb.billing.dto.PaymentDto;

public interface RazorpayService {
    RazorpayOrderResponse createOrder(Long billId);
    PaymentDto verifyAndProcessPayment(RazorpayVerifyRequest request);
}
