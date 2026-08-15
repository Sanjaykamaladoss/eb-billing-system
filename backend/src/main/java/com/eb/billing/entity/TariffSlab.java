package com.eb.billing.entity;

import com.eb.billing.enums.ConnectionType;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "tariff_slabs")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TariffSlab {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private ConnectionType connectionType; // DOMESTIC, COMMERCIAL, INDUSTRIAL

    @Column(nullable = false)
    private Integer fromUnit; // e.g. 0

    @Column(nullable = false)
    private Integer toUnit; // e.g. 100, 999999 for infinity

    @Column(nullable = false)
    private Double ratePerUnit; // e.g. 0.0 or 1.50 or 3.50

    @Column(nullable = false)
    @Builder.Default
    private Double fixedCharge = 0.0; // Fixed charge applicable to slab / connection

    @Column(nullable = false)
    @Builder.Default
    private Double taxPercentage = 5.0; // Electricity duty / Tax %

    @Column(nullable = false)
    @Builder.Default
    private Double subsidyPerUnit = 0.0; // Gov subsidy discount

    @Column(length = 255)
    private String description;

    @Column(nullable = false)
    @Builder.Default
    private boolean active = true;
}
