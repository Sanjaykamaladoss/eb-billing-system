package com.eb.billing.dto;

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
public class MeterReadingDto {
    private Long id;
    private Long meterId;
    private String meterNumber;
    private Long customerId;
    private String customerName;
    private Double previousReading;
    private Double currentReading;
    private Double unitsConsumed;
    private LocalDate readingDate;
    private String billingMonth;
    private String recordedBy;
    private String notes;
    private LocalDateTime createdAt;
}
