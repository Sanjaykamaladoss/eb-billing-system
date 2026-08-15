package com.eb.billing.controller;

import com.eb.billing.dto.*;
import com.eb.billing.security.UserPrincipal;
import com.eb.billing.service.CustomerService;
import com.eb.billing.service.PaymentService;
import com.eb.billing.service.RazorpayService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/payments")
@RequiredArgsConstructor
@Tag(name = "Payment & Razorpay", description = "Endpoints for Razorpay order creation, payment verification, offline receipts, and transaction history")
public class PaymentController {

    private final RazorpayService razorpayService;
    private final PaymentService paymentService;
    private final CustomerService customerService;

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Get all payment transactions (Admin only)")
    public ResponseEntity<ApiResponse<List<PaymentDto>>> getAllPayments() {
        List<PaymentDto> payments = paymentService.getAllPayments();
        return ResponseEntity.ok(ApiResponse.success(payments));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('CUSTOMER')")
    @Operation(summary = "Get payment transaction by ID")
    public ResponseEntity<ApiResponse<PaymentDto>> getPaymentById(@PathVariable Long id) {
        PaymentDto payment = paymentService.getPaymentById(id);
        return ResponseEntity.ok(ApiResponse.success(payment));
    }

    @GetMapping("/receipt/{receiptNumber}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('CUSTOMER')")
    @Operation(summary = "Get payment receipt by receipt number (e.g. RCP-20260815-1029)")
    public ResponseEntity<ApiResponse<PaymentDto>> getReceiptByNumber(@PathVariable String receiptNumber) {
        PaymentDto payment = paymentService.getPaymentByReceiptNumber(receiptNumber);
        return ResponseEntity.ok(ApiResponse.success(payment));
    }

    @GetMapping("/bill/{billId}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('CUSTOMER')")
    @Operation(summary = "Get payment receipt for a specific bill")
    public ResponseEntity<ApiResponse<PaymentDto>> getPaymentByBillId(@PathVariable Long billId) {
        PaymentDto payment = paymentService.getPaymentByBillId(billId);
        return ResponseEntity.ok(ApiResponse.success(payment));
    }

    @GetMapping("/my-payments")
    @PreAuthorize("hasRole('CUSTOMER')")
    @Operation(summary = "Get all payment transactions and receipts for logged-in customer")
    public ResponseEntity<ApiResponse<List<PaymentDto>>> getMyPayments(@AuthenticationPrincipal UserPrincipal userPrincipal) {
        CustomerDto customer = customerService.getCustomerByUserId(userPrincipal.getId());
        List<PaymentDto> payments = paymentService.getPaymentsByCustomerId(customer.getId());
        return ResponseEntity.ok(ApiResponse.success(payments));
    }

    @PostMapping("/razorpay/create-order")
    @PreAuthorize("hasRole('CUSTOMER') or hasRole('ADMIN')")
    @Operation(summary = "Create a Razorpay order for online bill payment")
    public ResponseEntity<ApiResponse<RazorpayOrderResponse>> createRazorpayOrder(@Valid @RequestBody RazorpayOrderRequest request) {
        RazorpayOrderResponse response = razorpayService.createOrder(request.getBillId());
        return ResponseEntity.ok(ApiResponse.success(response, "Razorpay order created successfully"));
    }

    @PostMapping("/razorpay/verify")
    @PreAuthorize("hasRole('CUSTOMER') or hasRole('ADMIN')")
    @Operation(summary = "Verify Razorpay payment signature, mark bill as PAID, and generate official receipt")
    public ResponseEntity<ApiResponse<PaymentDto>> verifyPayment(@Valid @RequestBody RazorpayVerifyRequest request) {
        PaymentDto payment = razorpayService.verifyAndProcessPayment(request);
        return ResponseEntity.ok(ApiResponse.success(payment, "Payment verified successfully. Receipt generated."));
    }

    @PostMapping("/offline")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Record offline/counter cash payment (Admin only)")
    public ResponseEntity<ApiResponse<PaymentDto>> recordOfflinePayment(
            @RequestParam Long billId,
            @RequestParam(required = false) Double amount,
            @RequestParam(required = false) String remarks) {

        PaymentDto payment = paymentService.recordOfflinePayment(billId, amount, remarks);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(payment, "Offline payment recorded successfully"));
    }
}
