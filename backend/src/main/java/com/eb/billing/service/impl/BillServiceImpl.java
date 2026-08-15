package com.eb.billing.service.impl;

import com.eb.billing.dto.BillBreakdownDto;
import com.eb.billing.dto.BillDto;
import com.eb.billing.dto.BillGenerationRequest;
import com.eb.billing.entity.Bill;
import com.eb.billing.entity.Meter;
import com.eb.billing.entity.MeterReading;
import com.eb.billing.enums.BillStatus;
import com.eb.billing.enums.MeterStatus;
import com.eb.billing.exception.BadRequestException;
import com.eb.billing.exception.ResourceNotFoundException;
import com.eb.billing.repository.BillRepository;
import com.eb.billing.repository.MeterReadingRepository;
import com.eb.billing.repository.MeterRepository;
import com.eb.billing.service.BillCalculationService;
import com.eb.billing.service.BillService;
import com.eb.billing.util.BillNumberGenerator;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class BillServiceImpl implements BillService {

    private final BillRepository billRepository;
    private final MeterRepository meterRepository;
    private final MeterReadingRepository meterReadingRepository;
    private final BillCalculationService billCalculationService;
    private final BillNumberGenerator billNumberGenerator;
    private final ObjectMapper objectMapper;

    @Override
    @Transactional(readOnly = true)
    public List<BillDto> getAllBills() {
        return billRepository.findAllByOrderByBillDateDesc()
                .stream().map(this::mapToDto).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<BillDto> getBillsByCustomerId(Long customerId) {
        return billRepository.findByCustomerIdOrderByBillDateDesc(customerId)
                .stream().map(this::mapToDto).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<BillDto> getBillsByCustomerIdAndStatus(Long customerId, BillStatus status) {
        return billRepository.findByCustomerIdAndStatusOrderByBillDateDesc(customerId, status)
                .stream().map(this::mapToDto).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<BillDto> getBillsByMeterId(Long meterId) {
        return billRepository.findByMeterIdOrderByBillDateDesc(meterId)
                .stream().map(this::mapToDto).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public BillDto getBillById(Long id) {
        Bill bill = billRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Bill", "id", id));
        return mapToDto(bill);
    }

    @Override
    @Transactional(readOnly = true)
    public BillDto getBillByBillNumber(String billNumber) {
        Bill bill = billRepository.findByBillNumber(billNumber)
                .orElseThrow(() -> new ResourceNotFoundException("Bill", "billNumber", billNumber));
        return mapToDto(bill);
    }

    @Override
    @Transactional
    public BillDto generateBillForReading(MeterReading reading, LocalDate dueDate) {
        Meter meter = reading.getMeter();

        // Check if bill already generated for this reading/month
        Optional<Bill> existing = billRepository.findByMeterIdAndBillingMonth(meter.getId(), reading.getBillingMonth());
        if (existing.isPresent()) {
            return mapToDto(existing.get());
        }

        BillBreakdownDto breakdown = billCalculationService.calculateBillBreakdown(meter, reading.getUnitsConsumed());

        LocalDate billDate = reading.getReadingDate() != null ? reading.getReadingDate() : LocalDate.now();
        LocalDate finalDueDate = dueDate != null ? dueDate : billDate.plusDays(15);

        String breakdownJson = "";
        try {
            breakdownJson = objectMapper.writeValueAsString(breakdown);
        } catch (Exception e) {
            log.error("Error serializing slab breakdown to JSON", e);
        }

        Bill bill = Bill.builder()
                .billNumber(billNumberGenerator.generateBillNumber())
                .customer(meter.getCustomer())
                .meter(meter)
                .meterReading(reading)
                .billingMonth(reading.getBillingMonth())
                .billDate(billDate)
                .dueDate(finalDueDate)
                .previousReading(reading.getPreviousReading())
                .currentReading(reading.getCurrentReading())
                .unitsConsumed(reading.getUnitsConsumed())
                .energyCharges(breakdown.getEnergyCharges())
                .fixedCharges(breakdown.getFixedCharges())
                .taxAmount(breakdown.getTaxAmount())
                .subsidyAmount(breakdown.getSubsidyAmount())
                .lateFee(breakdown.getLateFee())
                .totalAmount(breakdown.getTotalAmount())
                .paidAmount(0.0)
                .balanceAmount(breakdown.getTotalAmount())
                .status(BillStatus.PENDING)
                .slabBreakdownJson(breakdownJson)
                .build();

        Bill saved = billRepository.save(bill);
        return mapToDto(saved);
    }

    @Override
    @Transactional
    public BillDto generateBill(BillGenerationRequest request) {
        Meter meter = meterRepository.findById(request.getMeterId())
                .orElseThrow(() -> new ResourceNotFoundException("Meter", "id", request.getMeterId()));

        Optional<MeterReading> readingOpt = meterReadingRepository.findByMeterIdAndBillingMonth(meter.getId(), request.getBillingMonth());
        if (readingOpt.isEmpty()) {
            throw new BadRequestException("No meter reading found for meter " + meter.getMeterNumber() + " for month " + request.getBillingMonth() + ". Please record a reading first.");
        }

        return generateBillForReading(readingOpt.get(), request.getDueDate());
    }

    @Override
    @Transactional
    public List<BillDto> generateMonthlyBillsForActiveMeters(String billingMonth) {
        List<Meter> activeMeters = meterRepository.findAll().stream()
                .filter(m -> m.getStatus() == MeterStatus.ACTIVE)
                .collect(Collectors.toList());

        List<BillDto> generated = new ArrayList<>();
        for (Meter meter : activeMeters) {
            Optional<MeterReading> readingOpt = meterReadingRepository.findByMeterIdAndBillingMonth(meter.getId(), billingMonth);
            if (readingOpt.isPresent()) {
                Optional<Bill> existing = billRepository.findByMeterIdAndBillingMonth(meter.getId(), billingMonth);
                if (existing.isEmpty()) {
                    generated.add(generateBillForReading(readingOpt.get(), null));
                }
            }
        }
        return generated;
    }

    @Override
    @Transactional
    public BillDto updateBillStatus(Long id, BillStatus status) {
        Bill bill = billRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Bill", "id", id));

        bill.setStatus(status);
        if (status == BillStatus.PAID) {
            bill.setPaidAmount(bill.getTotalAmount());
            bill.setBalanceAmount(0.0);
            bill.setPaidAt(java.time.LocalDateTime.now());
        }

        Bill updated = billRepository.save(bill);
        return mapToDto(updated);
    }

    @Override
    @Transactional
    public void checkAndApplyOverdueFines() {
        List<Bill> pendingBills = billRepository.findByStatus(BillStatus.PENDING);
        LocalDate today = LocalDate.now();

        for (Bill bill : pendingBills) {
            if (bill.getDueDate().isBefore(today)) {
                bill.setStatus(BillStatus.OVERDUE);
                if (bill.getLateFee() == 0.0) {
                    double latePenalty = Math.max(50.0, Math.round(bill.getTotalAmount() * 0.02 * 100.0) / 100.0); // 2% penalty or min Rs 50
                    bill.setLateFee(latePenalty);
                    bill.setTotalAmount(bill.getTotalAmount() + latePenalty);
                    bill.setBalanceAmount(bill.getTotalAmount() - bill.getPaidAmount());
                }
                billRepository.save(bill);
            }
        }
    }

    private BillDto mapToDto(Bill bill) {
        LocalDate today = LocalDate.now();
        boolean isOverdue = bill.getStatus() == BillStatus.OVERDUE ||
                (bill.getStatus() == BillStatus.PENDING && bill.getDueDate().isBefore(today));
        long daysRemaining = ChronoUnit.DAYS.between(today, bill.getDueDate());

        BillBreakdownDto breakdown = null;
        if (bill.getSlabBreakdownJson() != null && !bill.getSlabBreakdownJson().isEmpty()) {
            try {
                breakdown = objectMapper.readValue(bill.getSlabBreakdownJson(), BillBreakdownDto.class);
            } catch (Exception ignored) {}
        }

        return BillDto.builder()
                .id(bill.getId())
                .billNumber(bill.getBillNumber())
                .customerId(bill.getCustomer().getId())
                .customerNumber(bill.getCustomer().getCustomerNumber())
                .customerName(bill.getCustomer().getFullName())
                .customerEmail(bill.getCustomer().getEmail())
                .customerPhone(bill.getCustomer().getPhone())
                .customerAddress(bill.getCustomer().getAddress())
                .customerCity(bill.getCustomer().getCity())
                .customerPincode(bill.getCustomer().getPincode())
                .meterId(bill.getMeter().getId())
                .meterNumber(bill.getMeter().getMeterNumber())
                .connectionType(bill.getMeter().getConnectionType())
                .billingMonth(bill.getBillingMonth())
                .billDate(bill.getBillDate())
                .dueDate(bill.getDueDate())
                .previousReading(bill.getPreviousReading())
                .currentReading(bill.getCurrentReading())
                .unitsConsumed(bill.getUnitsConsumed())
                .energyCharges(bill.getEnergyCharges())
                .fixedCharges(bill.getFixedCharges())
                .taxAmount(bill.getTaxAmount())
                .subsidyAmount(bill.getSubsidyAmount())
                .lateFee(bill.getLateFee())
                .totalAmount(bill.getTotalAmount())
                .paidAmount(bill.getPaidAmount())
                .balanceAmount(bill.getBalanceAmount())
                .status(bill.getStatus())
                .slabBreakdownJson(bill.getSlabBreakdownJson())
                .breakdown(breakdown)
                .paidAt(bill.getPaidAt())
                .createdAt(bill.getCreatedAt())
                .overdue(isOverdue)
                .daysRemaining(daysRemaining)
                .build();
    }
}
