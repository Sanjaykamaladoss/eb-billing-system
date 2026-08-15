package com.eb.billing.entity;

import com.eb.billing.enums.BillStatus;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "bills")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Bill {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false, length = 50)
    private String billNumber; // e.g. EB-202608-10023

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "customer_id", nullable = false)
    @JsonIgnore
    private Customer customer;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "meter_id", nullable = false)
    @JsonIgnore
    private Meter meter;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "reading_id")
    @JsonIgnore
    private MeterReading meterReading;

    @Column(nullable = false, length = 10)
    private String billingMonth; // e.g. "2026-08"

    @Column(nullable = false)
    private LocalDate billDate;

    @Column(nullable = false)
    private LocalDate dueDate;

    @Column(nullable = false)
    private Double previousReading;

    @Column(nullable = false)
    private Double currentReading;

    @Column(nullable = false)
    private Double unitsConsumed;

    @Column(nullable = false)
    private Double energyCharges; // Calculated from slabs

    @Column(nullable = false)
    private Double fixedCharges; // Fixed meter maintenance / sanctioned load fee

    @Column(nullable = false)
    private Double taxAmount; // Duty/Tax

    @Column(nullable = false)
    @Builder.Default
    private Double subsidyAmount = 0.0; // Gov discount

    @Column(nullable = false)
    @Builder.Default
    private Double lateFee = 0.0; // Late penalty if past due date

    @Column(nullable = false)
    private Double totalAmount; // energyCharges + fixedCharges + taxAmount - subsidyAmount + lateFee

    @Column(nullable = false)
    @Builder.Default
    private Double paidAmount = 0.0;

    @Column(nullable = false)
    private Double balanceAmount;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    @Builder.Default
    private BillStatus status = BillStatus.PENDING; // PENDING, PAID, OVERDUE, CANCELLED

    @Lob
    @Column(columnDefinition = "TEXT")
    private String slabBreakdownJson; // JSON string explaining exact slab breakdown

    private LocalDateTime paidAt;

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime createdAt;
}
