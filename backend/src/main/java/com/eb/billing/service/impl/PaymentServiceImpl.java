package com.eb.billing.service.impl;

import com.eb.billing.dto.PaymentDto;
import com.eb.billing.entity.Bill;
import com.eb.billing.entity.Payment;
import com.eb.billing.enums.BillStatus;
import com.eb.billing.enums.PaymentMethod;
import com.eb.billing.enums.PaymentStatus;
import com.eb.billing.exception.BadRequestException;
import com.eb.billing.exception.ResourceNotFoundException;
import com.eb.billing.repository.BillRepository;
import com.eb.billing.repository.PaymentRepository;
import com.eb.billing.service.PaymentService;
import com.eb.billing.util.ReceiptNumberGenerator;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PaymentServiceImpl implements PaymentService {

    private final PaymentRepository paymentRepository;
    private final BillRepository billRepository;
    private final ReceiptNumberGenerator receiptNumberGenerator;

    @Override
    @Transactional(readOnly = true)
    public List<PaymentDto> getAllPayments() {
        return paymentRepository.findAllByOrderByPaidAtDesc()
                .stream().map(this::mapToDto).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<PaymentDto> getPaymentsByCustomerId(Long customerId) {
        return paymentRepository.findByCustomerIdOrderByPaidAtDesc(customerId)
                .stream().map(this::mapToDto).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public PaymentDto getPaymentById(Long id) {
        Payment payment = paymentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Payment", "id", id));
        return mapToDto(payment);
    }

    @Override
    @Transactional(readOnly = true)
    public PaymentDto getPaymentByReceiptNumber(String receiptNumber) {
        Payment payment = paymentRepository.findByReceiptNumber(receiptNumber)
                .orElseThrow(() -> new ResourceNotFoundException("Payment", "receiptNumber", receiptNumber));
        return mapToDto(payment);
    }

    @Override
    @Transactional(readOnly = true)
    public PaymentDto getPaymentByBillId(Long billId) {
        Payment payment = paymentRepository.findByBillId(billId)
                .orElseThrow(() -> new ResourceNotFoundException("Payment", "billId", billId));
        return mapToDto(payment);
    }

    @Override
    @Transactional
    public PaymentDto recordOfflinePayment(Long billId, Double amount, String remarks) {
        Bill bill = billRepository.findById(billId)
                .orElseThrow(() -> new ResourceNotFoundException("Bill", "id", billId));

        if (bill.getStatus() == BillStatus.PAID) {
            throw new BadRequestException("Bill has already been paid.");
        }

        bill.setStatus(BillStatus.PAID);
        bill.setPaidAmount(amount != null ? amount : bill.getTotalAmount());
        bill.setBalanceAmount(0.0);
        bill.setPaidAt(LocalDateTime.now());
        billRepository.save(bill);

        String receiptNumber = receiptNumberGenerator.generateReceiptNumber();
        String txnId = receiptNumberGenerator.generateTransactionId();

        Payment payment = Payment.builder()
                .transactionId(txnId)
                .receiptNumber(receiptNumber)
                .bill(bill)
                .customer(bill.getCustomer())
                .amount(amount != null ? amount : bill.getTotalAmount())
                .paymentMethod(PaymentMethod.CASH)
                .paymentStatus(PaymentStatus.SUCCESS)
                .remarks(remarks != null ? remarks : "Counter Cash Payment")
                .build();

        Payment saved = paymentRepository.save(payment);
        return mapToDto(saved);
    }

    @Override
    public PaymentDto mapToDto(Payment payment) {
        Bill bill = payment.getBill();
        return PaymentDto.builder()
                .id(payment.getId())
                .transactionId(payment.getTransactionId())
                .receiptNumber(payment.getReceiptNumber())
                .billId(bill != null ? bill.getId() : null)
                .billNumber(bill != null ? bill.getBillNumber() : "N/A")
                .billingMonth(bill != null ? bill.getBillingMonth() : "N/A")
                .customerId(payment.getCustomer().getId())
                .customerNumber(payment.getCustomer().getCustomerNumber())
                .customerName(payment.getCustomer().getFullName())
                .customerEmail(payment.getCustomer().getEmail())
                .customerPhone(payment.getCustomer().getPhone())
                .customerAddress(payment.getCustomer().getAddress() + ", " + payment.getCustomer().getCity() + " - " + payment.getCustomer().getPincode())
                .meterNumber(bill != null && bill.getMeter() != null ? bill.getMeter().getMeterNumber() : "N/A")
                .connectionType(bill != null && bill.getMeter() != null ? bill.getMeter().getConnectionType() : null)
                .unitsConsumed(bill != null ? bill.getUnitsConsumed() : 0.0)
                .energyCharges(bill != null ? bill.getEnergyCharges() : 0.0)
                .fixedCharges(bill != null ? bill.getFixedCharges() : 0.0)
                .taxAmount(bill != null ? bill.getTaxAmount() : 0.0)
                .subsidyAmount(bill != null ? bill.getSubsidyAmount() : 0.0)
                .amount(payment.getAmount())
                .paymentMethod(payment.getPaymentMethod())
                .paymentStatus(payment.getPaymentStatus())
                .razorpayOrderId(payment.getRazorpayOrderId())
                .razorpayPaymentId(payment.getRazorpayPaymentId())
                .remarks(payment.getRemarks())
                .paidAt(payment.getPaidAt())
                .billDate(bill != null ? bill.getBillDate() : null)
                .dueDate(bill != null ? bill.getDueDate() : null)
                .build();
    }
}
