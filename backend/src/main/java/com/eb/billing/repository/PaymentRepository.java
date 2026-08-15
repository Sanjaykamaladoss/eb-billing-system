package com.eb.billing.repository;

import com.eb.billing.entity.Payment;
import com.eb.billing.enums.PaymentStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PaymentRepository extends JpaRepository<Payment, Long> {
    Optional<Payment> findByTransactionId(String transactionId);
    Optional<Payment> findByReceiptNumber(String receiptNumber);
    Optional<Payment> findByRazorpayOrderId(String razorpayOrderId);
    Optional<Payment> findByBillId(Long billId);
    List<Payment> findByCustomerIdOrderByPaidAtDesc(Long customerId);
    List<Payment> findAllByOrderByPaidAtDesc();

    @Query("SELECT COALESCE(SUM(p.amount), 0.0) FROM Payment p WHERE p.paymentStatus = :status")
    Double sumTotalPaymentsByStatus(@Param("status") PaymentStatus status);

    @Query("SELECT COALESCE(SUM(p.amount), 0.0) FROM Payment p WHERE p.paymentStatus = 'SUCCESS'")
    Double sumTotalCollectedRevenue();

    @Query("SELECT p.paymentMethod, COUNT(p), SUM(p.amount) FROM Payment p WHERE p.paymentStatus = 'SUCCESS' GROUP BY p.paymentMethod")
    List<Object[]> findPaymentMethodStats();
}
