package com.eb.billing.service.impl;

import com.eb.billing.dto.DashboardStatsDto;
import com.eb.billing.entity.Meter;
import com.eb.billing.enums.BillStatus;
import com.eb.billing.enums.ComplaintStatus;
import com.eb.billing.enums.MeterStatus;
import com.eb.billing.enums.PaymentStatus;
import com.eb.billing.repository.*;
import com.eb.billing.service.AdminService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AdminServiceImpl implements AdminService {

    private final CustomerRepository customerRepository;
    private final MeterRepository meterRepository;
    private final BillRepository billRepository;
    private final PaymentRepository paymentRepository;
    private final ComplaintRepository complaintRepository;

    @Override
    @Transactional(readOnly = true)
    public DashboardStatsDto getDashboardStats() {
        Double totalCollected = paymentRepository.sumTotalCollectedRevenue();
        if (totalCollected == null) totalCollected = 0.0;

        Double totalBilled = billRepository.sumTotalBilledAmount();
        if (totalBilled == null) totalBilled = 0.0;

        Double pendingAmount = billRepository.sumTotalAmountByStatus(BillStatus.PENDING);
        Double overdueAmount = billRepository.sumTotalAmountByStatus(BillStatus.OVERDUE);
        double totalOutstanding = (pendingAmount != null ? pendingAmount : 0.0) + (overdueAmount != null ? overdueAmount : 0.0);

        Double totalUnits = billRepository.sumTotalUnitsConsumed();
        if (totalUnits == null) totalUnits = 0.0;

        long totalCustomers = customerRepository.count();
        long totalMeters = meterRepository.count();
        long activeMeters = meterRepository.countByStatus(MeterStatus.ACTIVE);

        long pendingBills = billRepository.countByStatus(BillStatus.PENDING);
        long paidBills = billRepository.countByStatus(BillStatus.PAID);
        long overdueBills = billRepository.countByStatus(BillStatus.OVERDUE);
        long openComplaints = complaintRepository.countByStatus(ComplaintStatus.OPEN) + complaintRepository.countByStatus(ComplaintStatus.IN_PROGRESS);

        // Connection types breakdown
        List<Meter> allMeters = meterRepository.findAll();
        Map<String, Long> connectionTypeCounts = allMeters.stream()
                .collect(Collectors.groupingBy(m -> m.getConnectionType().name(), Collectors.counting()));

        // Payment method breakdown
        List<Object[]> paymentMethodRows = paymentRepository.findPaymentMethodStats();
        Map<String, Double> paymentMethodRevenues = new HashMap<>();
        for (Object[] row : paymentMethodRows) {
            String method = row[0].toString();
            Double amount = (Double) row[2];
            paymentMethodRevenues.put(method, amount);
        }

        // Monthly trends
        List<Object[]> monthlyRows = billRepository.findMonthlyConsumptionAndRevenue();
        List<DashboardStatsDto.MonthlyTrendDto> monthlyTrends = new ArrayList<>();
        for (Object[] row : monthlyRows) {
            String month = (String) row[0];
            Double units = (Double) row[1];
            Double billed = (Double) row[2];
            monthlyTrends.add(DashboardStatsDto.MonthlyTrendDto.builder()
                    .month(month)
                    .unitsConsumed(units != null ? units : 0.0)
                    .billedAmount(billed != null ? billed : 0.0)
                    .collectedAmount(billed != null ? billed * 0.85 : 0.0) // Trend estimate
                    .build());
        }

        return DashboardStatsDto.builder()
                .totalCollectedRevenue(round(totalCollected))
                .totalOutstandingDues(round(totalOutstanding))
                .totalBilledAmount(round(totalBilled))
                .totalUnitsConsumed(round(totalUnits))
                .totalCustomers(totalCustomers)
                .totalMeters(totalMeters)
                .activeMeters(activeMeters)
                .pendingBillsCount(pendingBills)
                .paidBillsCount(paidBills)
                .overdueBillsCount(overdueBills)
                .openComplaintsCount(openComplaints)
                .monthlyTrends(monthlyTrends)
                .connectionTypeCounts(connectionTypeCounts)
                .paymentMethodRevenues(paymentMethodRevenues)
                .build();
    }

    private double round(double val) {
        return Math.round(val * 100.0) / 100.0;
    }
}
