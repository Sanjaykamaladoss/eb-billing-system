package com.eb.billing.service.impl;

import com.eb.billing.dto.PaymentDto;
import com.eb.billing.dto.RazorpayOrderResponse;
import com.eb.billing.dto.RazorpayVerifyRequest;
import com.eb.billing.entity.Bill;
import com.eb.billing.entity.Payment;
import com.eb.billing.enums.BillStatus;
import com.eb.billing.enums.PaymentMethod;
import com.eb.billing.enums.PaymentStatus;
import com.eb.billing.exception.BadRequestException;
import com.eb.billing.exception.PaymentException;
import com.eb.billing.exception.ResourceNotFoundException;
import com.eb.billing.repository.BillRepository;
import com.eb.billing.repository.PaymentRepository;
import com.eb.billing.service.PaymentService;
import com.eb.billing.service.RazorpayService;
import com.eb.billing.util.RazorpaySignatureValidator;
import com.eb.billing.util.ReceiptNumberGenerator;
import com.razorpay.Order;
import com.razorpay.RazorpayClient;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class RazorpayServiceImpl implements RazorpayService {

    @Value("${razorpay.key.id:rzp_test_mockKey12345}")
    private String keyId;

    @Value("${razorpay.key.secret:mockSecretKey1234567890}")
    private String keySecret;

    @Value("${razorpay.mock.enabled:true}")
    private boolean mockEnabled;

    private final BillRepository billRepository;
    private final PaymentRepository paymentRepository;
    private final ReceiptNumberGenerator receiptNumberGenerator;
    private final RazorpaySignatureValidator signatureValidator;
    private final PaymentService paymentService;

    @Override
    @Transactional(readOnly = true)
    public RazorpayOrderResponse createOrder(Long billId) {
        Bill bill = billRepository.findById(billId)
                .orElseThrow(() -> new ResourceNotFoundException("Bill", "id", billId));

        if (bill.getStatus() == BillStatus.PAID) {
            throw new BadRequestException("Bill " + bill.getBillNumber() + " has already been paid.");
        }

        double amountToPay = bill.getBalanceAmount() > 0 ? bill.getBalanceAmount() : bill.getTotalAmount();
        long amountInPaise = Math.round(amountToPay * 100);

        String orderId;
        boolean isMock = mockEnabled || keyId.startsWith("rzp_test_mock");

        if (!isMock) {
            try {
                RazorpayClient client = new RazorpayClient(keyId, keySecret);
                JSONObject orderRequest = new JSONObject();
                orderRequest.put("amount", amountInPaise);
                orderRequest.put("currency", "INR");
                orderRequest.put("receipt", bill.getBillNumber());
                JSONObject notes = new JSONObject();
                notes.put("customerNumber", bill.getCustomer().getCustomerNumber());
                notes.put("meterNumber", bill.getMeter().getMeterNumber());
                orderRequest.put("notes", notes);

                Order order = client.orders.create(orderRequest);
                orderId = order.get("id");
            } catch (Exception e) {
                log.warn("Razorpay API call failed, falling back to simulated order ID. Error: {}", e.getMessage());
                orderId = "order_mock_" + UUID.randomUUID().toString().replace("-", "").substring(0, 14);
                isMock = true;
            }
        } else {
            orderId = "order_mock_" + UUID.randomUUID().toString().replace("-", "").substring(0, 14);
        }

        return RazorpayOrderResponse.builder()
                .orderId(orderId)
                .amount(amountToPay)
                .amountInPaise(amountInPaise)
                .currency("INR")
                .billId(bill.getId())
                .billNumber(bill.getBillNumber())
                .customerName(bill.getCustomer().getFullName())
                .customerEmail(bill.getCustomer().getEmail())
                .customerPhone(bill.getCustomer().getPhone())
                .razorpayKeyId(keyId)
                .mockMode(isMock)
                .build();
    }

    @Override
    @Transactional
    public PaymentDto verifyAndProcessPayment(RazorpayVerifyRequest request) {
        Bill bill = billRepository.findById(request.getBillId())
                .orElseThrow(() -> new ResourceNotFoundException("Bill", "id", request.getBillId()));

        if (bill.getStatus() == BillStatus.PAID) {
            throw new BadRequestException("Bill has already been paid.");
        }

        boolean isMockOrder = request.getRazorpayOrderId() != null && request.getRazorpayOrderId().startsWith("order_mock_");
        boolean isMockKey = keyId.startsWith("rzp_test_mock") || mockEnabled;

        if (!isMockOrder && !isMockKey) {
            boolean isValid = signatureValidator.verifySignature(
                    request.getRazorpayOrderId(),
                    request.getRazorpayPaymentId(),
                    request.getRazorpaySignature(),
                    keySecret
            );

            if (!isValid) {
                throw new PaymentException("Invalid Razorpay payment signature. Payment verification failed.");
            }
        }

        // Mark Bill as PAID
        bill.setStatus(BillStatus.PAID);
        bill.setPaidAmount(bill.getTotalAmount());
        bill.setBalanceAmount(0.0);
        bill.setPaidAt(LocalDateTime.now());
        billRepository.save(bill);

        // Record Payment & Generate Receipt
        String receiptNumber = receiptNumberGenerator.generateReceiptNumber();
        String txnId = receiptNumberGenerator.generateTransactionId();

        Payment payment = Payment.builder()
                .transactionId(txnId)
                .receiptNumber(receiptNumber)
                .bill(bill)
                .customer(bill.getCustomer())
                .amount(bill.getTotalAmount())
                .paymentMethod(request.getPaymentMethod() != null ? request.getPaymentMethod() : PaymentMethod.RAZORPAY_UPI)
                .paymentStatus(PaymentStatus.SUCCESS)
                .razorpayOrderId(request.getRazorpayOrderId())
                .razorpayPaymentId(request.getRazorpayPaymentId())
                .razorpaySignature(request.getRazorpaySignature())
                .remarks("Online Payment via Razorpay for " + bill.getBillingMonth())
                .build();

        Payment saved = paymentRepository.save(payment);
        return paymentService.mapToDto(saved);
    }
}
