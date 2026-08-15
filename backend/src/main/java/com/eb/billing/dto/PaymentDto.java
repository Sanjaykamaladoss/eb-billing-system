package com.eb.billing.dto;

import com.eb.billing.enums.ConnectionType;
import com.eb.billing.enums.PaymentMethod;
import com.eb.billing.enums.PaymentStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PaymentDto {
    private Long id;
    private String transactionId;
    private String receiptNumber;
    private Long billId;
    private String billNumber;
    private String billingMonth;
    private Long customerId;
    private String customerNumber;
    private String customerName;
    private String customerEmail;
    private String customerPhone;
    private String customerAddress;
    private String meterNumber;
    private ConnectionType connectionType;
    private Double unitsConsumed;
    private Double energyCharges;
    private Double fixedCharges;
    private Double taxAmount;
    private Double subsidyAmount;
    private Double amount;
    private PaymentMethod paymentMethod;
    private PaymentStatus paymentStatus;
    private String razorpayOrderId;
    private String razorpayPaymentId;
    private String remarks;
    private LocalDateTime paidAt;
    private LocalDate billDate;
    private LocalDate dueDate;
}
