package com.eb.billing.service.impl;

import com.eb.billing.dto.MeterCreateRequest;
import com.eb.billing.dto.MeterDto;
import com.eb.billing.entity.Customer;
import com.eb.billing.entity.Meter;
import com.eb.billing.enums.MeterStatus;
import com.eb.billing.exception.BadRequestException;
import com.eb.billing.exception.ResourceNotFoundException;
import com.eb.billing.repository.CustomerRepository;
import com.eb.billing.repository.MeterRepository;
import com.eb.billing.service.MeterService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class MeterServiceImpl implements MeterService {

    private final MeterRepository meterRepository;
    private final CustomerRepository customerRepository;

    @Override
    @Transactional(readOnly = true)
    public List<MeterDto> getAllMeters() {
        return meterRepository.findAll().stream().map(this::mapToDto).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<MeterDto> getMetersByCustomerId(Long customerId) {
        return meterRepository.findByCustomerId(customerId).stream().map(this::mapToDto).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public MeterDto getMeterById(Long id) {
        Meter meter = meterRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Meter", "id", id));
        return mapToDto(meter);
    }

    @Override
    @Transactional(readOnly = true)
    public MeterDto getMeterByMeterNumber(String meterNumber) {
        Meter meter = meterRepository.findByMeterNumber(meterNumber)
                .orElseThrow(() -> new ResourceNotFoundException("Meter", "meterNumber", meterNumber));
        return mapToDto(meter);
    }

    @Override
    @Transactional
    public MeterDto createMeter(MeterCreateRequest request) {
        if (meterRepository.existsByMeterNumber(request.getMeterNumber())) {
            throw new BadRequestException("Meter number already registered: " + request.getMeterNumber());
        }

        Customer customer = customerRepository.findById(request.getCustomerId())
                .orElseThrow(() -> new ResourceNotFoundException("Customer", "id", request.getCustomerId()));

        Meter meter = Meter.builder()
                .meterNumber(request.getMeterNumber().trim().toUpperCase())
                .customer(customer)
                .connectionType(request.getConnectionType())
                .phaseType(request.getPhaseType())
                .sanctionedLoadKw(request.getSanctionedLoadKw())
                .status(MeterStatus.ACTIVE)
                .installationDate(request.getInstallationDate() != null ? request.getInstallationDate() : LocalDate.now())
                .initialReading(request.getInitialReading() != null ? request.getInitialReading() : 0.0)
                .currentReading(request.getInitialReading() != null ? request.getInitialReading() : 0.0)
                .build();

        Meter saved = meterRepository.save(meter);
        return mapToDto(saved);
    }

    @Override
    @Transactional
    public MeterDto updateMeterStatus(Long id, String status) {
        Meter meter = meterRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Meter", "id", id));

        try {
            meter.setStatus(MeterStatus.valueOf(status.toUpperCase()));
        } catch (IllegalArgumentException e) {
            throw new BadRequestException("Invalid meter status: " + status);
        }

        Meter updated = meterRepository.save(meter);
        return mapToDto(updated);
    }

    private MeterDto mapToDto(Meter meter) {
        return MeterDto.builder()
                .id(meter.getId())
                .meterNumber(meter.getMeterNumber())
                .customerId(meter.getCustomer().getId())
                .customerNumber(meter.getCustomer().getCustomerNumber())
                .customerName(meter.getCustomer().getFullName())
                .connectionType(meter.getConnectionType())
                .phaseType(meter.getPhaseType())
                .sanctionedLoadKw(meter.getSanctionedLoadKw())
                .status(meter.getStatus())
                .installationDate(meter.getInstallationDate())
                .initialReading(meter.getInitialReading())
                .currentReading(meter.getCurrentReading())
                .build();
    }
}
