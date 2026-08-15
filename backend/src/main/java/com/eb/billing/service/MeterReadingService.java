package com.eb.billing.service;

import com.eb.billing.dto.MeterReadingDto;
import com.eb.billing.dto.MeterReadingRequest;

import java.util.List;

public interface MeterReadingService {
    List<MeterReadingDto> getReadingsByMeterId(Long meterId);
    MeterReadingDto recordReading(MeterReadingRequest request, String recordedBy);
    MeterReadingDto getReadingById(Long id);
}
