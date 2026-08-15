package com.eb.billing.entity;

import com.eb.billing.enums.ConnectionType;
import com.eb.billing.enums.MeterStatus;
import com.eb.billing.enums.PhaseType;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "meters")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Meter {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false, length = 50)
    private String meterNumber; // e.g. MTR-78291

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "customer_id", nullable = false)
    @JsonIgnore
    private Customer customer;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private ConnectionType connectionType; // DOMESTIC, COMMERCIAL, INDUSTRIAL

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private PhaseType phaseType; // SINGLE_PHASE, THREE_PHASE

    @Column(nullable = false)
    private Double sanctionedLoadKw; // e.g. 3.0 kW

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    @Builder.Default
    private MeterStatus status = MeterStatus.ACTIVE;

    @Column(nullable = false)
    private LocalDate installationDate;

    @Column(nullable = false)
    @Builder.Default
    private Double initialReading = 0.0;

    @Column(nullable = false)
    @Builder.Default
    private Double currentReading = 0.0;

    @OneToMany(mappedBy = "meter", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    @JsonIgnore
    private List<MeterReading> readings = new ArrayList<>();

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime createdAt;
}
