package com.eb.billing.dto;

import com.eb.billing.enums.ConnectionType;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TariffSlabDto {
    private Long id;

    @NotNull(message = "Connection type is required")
    private ConnectionType connectionType;

    @NotNull(message = "From unit is required")
    @PositiveOrZero
    private Integer fromUnit;

    @NotNull(message = "To unit is required")
    @PositiveOrZero
    private Integer toUnit;

    @NotNull(message = "Rate per unit is required")
    @PositiveOrZero
    private Double ratePerUnit;

    @Builder.Default
    private Double fixedCharge = 0.0;
    @Builder.Default
    private Double taxPercentage = 5.0;
    @Builder.Default
    private Double subsidyPerUnit = 0.0;
    private String description;
    @Builder.Default
    private boolean active = true;
}
