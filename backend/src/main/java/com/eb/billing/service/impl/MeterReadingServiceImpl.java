package com.eb.billing.service.impl;

import com.eb.billing.dto.MeterReadingDto;
import com.eb.billing.dto.MeterReadingRequest;
import com.eb.billing.entity.Meter;
import com.eb.billing.entity.MeterReading;
import com.eb.billing.exception.BadRequestException;
import com.eb.billing.exception.ResourceNotFoundException;
import com.eb.billing.repository.MeterReadingRepository;
import com.eb.billing.repository.MeterRepository;
import com.eb.billing.service.BillService;
import com.eb.billing.service.MeterReadingService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class MeterReadingServiceImpl implements MeterReadingService {

    private final MeterReadingRepository meterReadingRepository;
    private final MeterRepository meterRepository;
    private final BillService billService;

    @Override
    @Transactional(readOnly = true)
    public List<MeterReadingDto> getReadingsByMeterId(Long meterId) {
        return meterReadingRepository.findByMeterIdOrderByReadingDateDesc(meterId)
                .stream().map(this::mapToDto).collect(Collectors.toList());
    }

    @Override
    @Transactional
    public MeterReadingDto recordReading(MeterReadingRequest request, String recordedBy) {
        Meter meter = meterRepository.findById(request.getMeterId())
                .orElseThrow(() -> new ResourceNotFoundException("Meter", "id", request.getMeterId()));

        Optional<MeterReading> existing = meterReadingRepository.findByMeterIdAndBillingMonth(meter.getId(), request.getBillingMonth());
        if (existing.isPresent()) {
            throw new BadRequestException("A reading for meter " + meter.getMeterNumber() + " for month " + request.getBillingMonth() + " has already been recorded.");
        }

        double previousReading = meter.getCurrentReading() != null ? meter.getCurrentReading() : 0.0;
        if (request.getCurrentReading() < previousReading) {
            throw new BadRequestException(String.format("Current reading (%.2f) cannot be less than previous reading (%.2f)",
                    request.getCurrentReading(), previousReading));
        }

        double unitsConsumed = request.getCurrentReading() - previousReading;
        LocalDate readingDate = request.getReadingDate() != null ? request.getReadingDate() : LocalDate.now();

        MeterReading reading = MeterReading.builder()
                .meter(meter)
                .previousReading(previousReading)
                .currentReading(request.getCurrentReading())
                .unitsConsumed(unitsConsumed)
                .readingDate(readingDate)
                .billingMonth(request.getBillingMonth())
                .recordedBy(recordedBy != null ? recordedBy : "Admin")
                .notes(request.getNotes())
                .build();

        MeterReading savedReading = meterReadingRepository.save(reading);

        // Update meter current reading
        meter.setCurrentReading(request.getCurrentReading());
        meterRepository.save(meter);

        // Auto generate bill if requested
        if (request.isAutoGenerateBill()) {
            billService.generateBillForReading(savedReading, null);
        }

        return mapToDto(savedReading);
    }

    @Override
    @Transactional(readOnly = true)
    public MeterReadingDto getReadingById(Long id) {
        MeterReading reading = meterReadingRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("MeterReading", "id", id));
        return mapToDto(reading);
    }

    private MeterReadingDto mapToDto(MeterReading reading) {
        return MeterReadingDto.builder()
                .id(reading.getId())
                .meterId(reading.getMeter().getId())
                .meterNumber(reading.getMeter().getMeterNumber())
                .customerId(reading.getMeter().getCustomer().getId())
                .customerName(reading.getMeter().getCustomer().getFullName())
                .previousReading(reading.getPreviousReading())
                .currentReading(reading.getCurrentReading())
                .unitsConsumed(reading.getUnitsConsumed())
                .readingDate(reading.getReadingDate())
                .billingMonth(reading.getBillingMonth())
                .recordedBy(reading.getRecordedBy())
                .notes(reading.getNotes())
                .createdAt(reading.getCreatedAt())
                .build();
    }
}
