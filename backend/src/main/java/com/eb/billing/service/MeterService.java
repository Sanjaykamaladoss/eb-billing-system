package com.eb.billing.service;

import com.eb.billing.dto.MeterCreateRequest;
import com.eb.billing.dto.MeterDto;

import java.util.List;

public interface MeterService {
    List<MeterDto> getAllMeters();
    List<MeterDto> getMetersByCustomerId(Long customerId);
    MeterDto getMeterById(Long id);
    MeterDto getMeterByMeterNumber(String meterNumber);
    MeterDto createMeter(MeterCreateRequest request);
    MeterDto updateMeterStatus(Long id, String status);
}
