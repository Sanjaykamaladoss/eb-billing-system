package com.eb.billing.repository;

import com.eb.billing.entity.MeterReading;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface MeterReadingRepository extends JpaRepository<MeterReading, Long> {
    List<MeterReading> findByMeterIdOrderByReadingDateDesc(Long meterId);
    Optional<MeterReading> findTopByMeterIdOrderByReadingDateDesc(Long meterId);
    Optional<MeterReading> findByMeterIdAndBillingMonth(Long meterId, String billingMonth);
    boolean existsByMeterIdAndBillingMonth(Long meterId, String billingMonth);
}
