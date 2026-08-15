package com.eb.billing.dto;

import com.eb.billing.enums.ConnectionType;
import com.eb.billing.enums.PhaseType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Data;

import java.time.LocalDate;

@Data
public class MeterCreateRequest {

    @NotNull(message = "Customer ID is required")
    private Long customerId;

    @NotBlank(message = "Meter number is required")
    private String meterNumber;

    @NotNull(message = "Connection type is required")
    private ConnectionType connectionType;

    @NotNull(message = "Phase type is required")
    private PhaseType phaseType;

    @NotNull(message = "Sanctioned load is required")
    @Positive(message = "Sanctioned load must be greater than 0")
    private Double sanctionedLoadKw;

    private Double initialReading = 0.0;

    private LocalDate installationDate = LocalDate.now();
}
