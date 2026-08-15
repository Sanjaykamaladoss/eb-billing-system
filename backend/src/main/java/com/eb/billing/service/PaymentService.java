package com.eb.billing.service;

import com.eb.billing.dto.PaymentDto;
import com.eb.billing.entity.Payment;

import java.util.List;

public interface PaymentService {
    List<PaymentDto> getAllPayments();
    List<PaymentDto> getPaymentsByCustomerId(Long customerId);
    PaymentDto getPaymentById(Long id);
    PaymentDto getPaymentByReceiptNumber(String receiptNumber);
    PaymentDto getPaymentByBillId(Long billId);
    PaymentDto recordOfflinePayment(Long billId, Double amount, String remarks);
    PaymentDto mapToDto(Payment payment);
}
