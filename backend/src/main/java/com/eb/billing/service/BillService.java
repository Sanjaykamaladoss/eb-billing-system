package com.eb.billing.service;

import com.eb.billing.dto.BillDto;
import com.eb.billing.dto.BillGenerationRequest;
import com.eb.billing.entity.MeterReading;
import com.eb.billing.enums.BillStatus;

import java.time.LocalDate;
import java.util.List;

public interface BillService {
    List<BillDto> getAllBills();
    List<BillDto> getBillsByCustomerId(Long customerId);
    List<BillDto> getBillsByCustomerIdAndStatus(Long customerId, BillStatus status);
    List<BillDto> getBillsByMeterId(Long meterId);
    BillDto getBillById(Long id);
    BillDto getBillByBillNumber(String billNumber);
    BillDto generateBillForReading(MeterReading reading, LocalDate dueDate);
    BillDto generateBill(BillGenerationRequest request);
    List<BillDto> generateMonthlyBillsForActiveMeters(String billingMonth);
    BillDto updateBillStatus(Long id, BillStatus status);
    void checkAndApplyOverdueFines();
}
