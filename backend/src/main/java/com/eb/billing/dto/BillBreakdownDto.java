package com.eb.billing.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BillBreakdownDto {
    private double unitsConsumed;
    private List<SlabCalculationItemDto> slabBreakdown;
    private double energyCharges;
    private double fixedCharges;
    private double taxRatePercent;
    private double taxAmount;
    private double subsidyAmount;
    private double lateFee;
    private double totalAmount;
}
