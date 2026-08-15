package com.eb.billing.dto;

import com.eb.billing.enums.BillStatus;
import com.eb.billing.enums.ConnectionType;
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
public class BillDto {
    private Long id;
    private String billNumber;
    private Long customerId;
    private String customerNumber;
    private String customerName;
    private String customerEmail;
    private String customerPhone;
    private String customerAddress;
    private String customerCity;
    private String customerPincode;
    private Long meterId;
    private String meterNumber;
    private ConnectionType connectionType;
    private String billingMonth;
    private LocalDate billDate;
    private LocalDate dueDate;
    private Double previousReading;
    private Double currentReading;
    private Double unitsConsumed;
    private Double energyCharges;
    private Double fixedCharges;
    private Double taxAmount;
    private Double subsidyAmount;
    private Double lateFee;
    private Double totalAmount;
    private Double paidAmount;
    private Double balanceAmount;
    private BillStatus status;
    private String slabBreakdownJson;
    private BillBreakdownDto breakdown;
    private LocalDateTime paidAt;
    private LocalDateTime createdAt;
    private boolean overdue;
    private Long daysRemaining;
}
