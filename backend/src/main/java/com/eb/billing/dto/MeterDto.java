package com.eb.billing.dto;

import com.eb.billing.enums.ConnectionType;
import com.eb.billing.enums.MeterStatus;
import com.eb.billing.enums.PhaseType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MeterDto {
    private Long id;
    private String meterNumber;
    private Long customerId;
    private String customerNumber;
    private String customerName;
    private ConnectionType connectionType;
    private PhaseType phaseType;
    private Double sanctionedLoadKw;
    private MeterStatus status;
    private LocalDate installationDate;
    private Double initialReading;
    private Double currentReading;
}
