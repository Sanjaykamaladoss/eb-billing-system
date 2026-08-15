package com.eb.billing.service.impl;

import com.eb.billing.dto.BillBreakdownDto;
import com.eb.billing.dto.SlabCalculationItemDto;
import com.eb.billing.entity.Meter;
import com.eb.billing.entity.TariffSlab;
import com.eb.billing.enums.ConnectionType;
import com.eb.billing.service.BillCalculationService;
import com.eb.billing.service.TariffService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class BillCalculationServiceImpl implements BillCalculationService {

    private final TariffService tariffService;

    @Override
    public BillBreakdownDto calculateBillBreakdown(Meter meter, double unitsConsumed) {
        ConnectionType connectionType = meter.getConnectionType();
        List<TariffSlab> slabs = tariffService.getActiveSlabsForConnection(connectionType);

        if (slabs == null || slabs.isEmpty()) {
            // Default fallback if no slabs configured in DB
            slabs = getDefaultSlabsForConnection(connectionType);
        }

        List<SlabCalculationItemDto> slabBreakdown = new ArrayList<>();
        double remainingUnits = Math.max(0.0, unitsConsumed);
        double totalEnergyCharges = 0.0;
        double maxFixedCharge = 50.0;
        double taxPercentage = 5.0;
        double totalSubsidy = 0.0;

        for (TariffSlab slab : slabs) {
            if (slab.getFixedCharge() != null && slab.getFixedCharge() > maxFixedCharge) {
                maxFixedCharge = slab.getFixedCharge();
            }
            if (slab.getTaxPercentage() != null) {
                taxPercentage = slab.getTaxPercentage();
            }

            int slabCapacity = slab.getToUnit() - slab.getFromUnit();
            if (slab.getToUnit() >= 999999) {
                slabCapacity = Integer.MAX_VALUE;
            }

            if (remainingUnits > 0) {
                double unitsInCurrentSlab = Math.min(remainingUnits, slabCapacity);
                double slabAmount = round(unitsInCurrentSlab * slab.getRatePerUnit());
                totalEnergyCharges += slabAmount;

                String rangeLabel = (slab.getToUnit() >= 999999)
                        ? slab.getFromUnit() + "+ Units"
                        : slab.getFromUnit() + " - " + slab.getToUnit() + " Units";

                slabBreakdown.add(SlabCalculationItemDto.builder()
                        .slabRange(rangeLabel)
                        .unitsInSlab(round(unitsInCurrentSlab))
                        .rate(slab.getRatePerUnit())
                        .amount(slabAmount)
                        .build());

                if (slab.getSubsidyPerUnit() != null && slab.getSubsidyPerUnit() > 0) {
                    totalSubsidy += round(unitsInCurrentSlab * slab.getSubsidyPerUnit());
                }

                remainingUnits -= unitsInCurrentSlab;
            } else {
                break;
            }
        }

        // Adjust fixed charge by sanctioned load if commercial/industrial
        double fixedCharges = maxFixedCharge;
        if (connectionType == ConnectionType.COMMERCIAL || connectionType == ConnectionType.INDUSTRIAL) {
            double load = meter.getSanctionedLoadKw() != null ? meter.getSanctionedLoadKw() : 1.0;
            fixedCharges = round(maxFixedCharge * Math.max(1.0, load / 2.0));
        }

        double taxableAmount = Math.max(0.0, totalEnergyCharges + fixedCharges - totalSubsidy);
        double taxAmount = round((taxableAmount * taxPercentage) / 100.0);
        double totalAmount = round(totalEnergyCharges + fixedCharges + taxAmount - totalSubsidy);

        return BillBreakdownDto.builder()
                .unitsConsumed(round(unitsConsumed))
                .slabBreakdown(slabBreakdown)
                .energyCharges(round(totalEnergyCharges))
                .fixedCharges(round(fixedCharges))
                .taxRatePercent(taxPercentage)
                .taxAmount(round(taxAmount))
                .subsidyAmount(round(totalSubsidy))
                .lateFee(0.0)
                .totalAmount(round(totalAmount))
                .build();
    }

    private List<TariffSlab> getDefaultSlabsForConnection(ConnectionType type) {
        List<TariffSlab> list = new ArrayList<>();
        if (type == ConnectionType.DOMESTIC) {
            list.add(TariffSlab.builder().connectionType(type).fromUnit(0).toUnit(100).ratePerUnit(0.0).fixedCharge(50.0).taxPercentage(5.0).subsidyPerUnit(1.5).build());
            list.add(TariffSlab.builder().connectionType(type).fromUnit(100).toUnit(200).ratePerUnit(3.50).fixedCharge(50.0).taxPercentage(5.0).build());
            list.add(TariffSlab.builder().connectionType(type).fromUnit(200).toUnit(500).ratePerUnit(6.00).fixedCharge(50.0).taxPercentage(5.0).build());
            list.add(TariffSlab.builder().connectionType(type).fromUnit(500).toUnit(999999).ratePerUnit(8.50).fixedCharge(50.0).taxPercentage(5.0).build());
        } else if (type == ConnectionType.COMMERCIAL) {
            list.add(TariffSlab.builder().connectionType(type).fromUnit(0).toUnit(300).ratePerUnit(7.50).fixedCharge(150.0).taxPercentage(8.0).build());
            list.add(TariffSlab.builder().connectionType(type).fromUnit(300).toUnit(999999).ratePerUnit(10.00).fixedCharge(150.0).taxPercentage(8.0).build());
        } else {
            list.add(TariffSlab.builder().connectionType(type).fromUnit(0).toUnit(1000).ratePerUnit(9.50).fixedCharge(300.0).taxPercentage(10.0).build());
            list.add(TariffSlab.builder().connectionType(type).fromUnit(1000).toUnit(999999).ratePerUnit(12.00).fixedCharge(300.0).taxPercentage(10.0).build());
        }
        return list;
    }

    private double round(double val) {
        return BigDecimal.valueOf(val).setScale(2, RoundingMode.HALF_UP).doubleValue();
    }
}
