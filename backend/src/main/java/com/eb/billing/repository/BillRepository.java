package com.eb.billing.repository;

import com.eb.billing.entity.Bill;
import com.eb.billing.enums.BillStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface BillRepository extends JpaRepository<Bill, Long> {
    Optional<Bill> findByBillNumber(String billNumber);
    List<Bill> findByCustomerIdOrderByBillDateDesc(Long customerId);
    List<Bill> findByCustomerIdAndStatusOrderByBillDateDesc(Long customerId, BillStatus status);
    List<Bill> findByMeterIdOrderByBillDateDesc(Long meterId);
    Optional<Bill> findByMeterIdAndBillingMonth(Long meterId, String billingMonth);
    List<Bill> findByStatus(BillStatus status);
    List<Bill> findAllByOrderByBillDateDesc();

    @Query("SELECT COUNT(b) FROM Bill b WHERE b.status = :status")
    long countByStatus(@Param("status") BillStatus status);

    @Query("SELECT COALESCE(SUM(b.totalAmount), 0.0) FROM Bill b WHERE b.status = :status")
    Double sumTotalAmountByStatus(@Param("status") BillStatus status);

    @Query("SELECT COALESCE(SUM(b.totalAmount), 0.0) FROM Bill b")
    Double sumTotalBilledAmount();

    @Query("SELECT COALESCE(SUM(b.unitsConsumed), 0.0) FROM Bill b")
    Double sumTotalUnitsConsumed();

    @Query("SELECT b.billingMonth, SUM(b.unitsConsumed), SUM(b.totalAmount) FROM Bill b GROUP BY b.billingMonth ORDER BY b.billingMonth ASC")
    List<Object[]> findMonthlyConsumptionAndRevenue();
}
