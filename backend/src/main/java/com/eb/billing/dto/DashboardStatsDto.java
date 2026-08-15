package com.eb.billing.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DashboardStatsDto {
    private double totalCollectedRevenue;
    private double totalOutstandingDues;
    private double totalBilledAmount;
    private double totalUnitsConsumed;
    private long totalCustomers;
    private long totalMeters;
    private long activeMeters;
    private long pendingBillsCount;
    private long paidBillsCount;
    private long overdueBillsCount;
    private long openComplaintsCount;

    private List<MonthlyTrendDto> monthlyTrends;
    private Map<String, Long> connectionTypeCounts;
    private Map<String, Double> paymentMethodRevenues;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class MonthlyTrendDto {
        private String month;
        private double unitsConsumed;
        private double billedAmount;
        private double collectedAmount;
    }
}
