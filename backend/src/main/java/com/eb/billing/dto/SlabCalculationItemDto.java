package com.eb.billing.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SlabCalculationItemDto {
    private String slabRange; // e.g. "0 - 100 Units"
    private double unitsInSlab;
    private double rate;
    private double amount;
}
