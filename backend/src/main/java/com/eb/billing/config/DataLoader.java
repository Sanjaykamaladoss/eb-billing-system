package com.eb.billing.config;

import com.eb.billing.dto.BillBreakdownDto;
import com.eb.billing.entity.*;
import com.eb.billing.enums.*;
import com.eb.billing.repository.*;
import com.eb.billing.service.BillCalculationService;
import com.eb.billing.util.BillNumberGenerator;
import com.eb.billing.util.ReceiptNumberGenerator;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataLoader implements CommandLineRunner {

    private final UserRepository userRepository;
    private final CustomerRepository customerRepository;
    private final MeterRepository meterRepository;
    private final MeterReadingRepository meterReadingRepository;
    private final TariffSlabRepository tariffSlabRepository;
    private final BillRepository billRepository;
    private final PaymentRepository paymentRepository;
    private final ComplaintRepository complaintRepository;
    private final PasswordEncoder passwordEncoder;
    private final BillCalculationService calculationService;
    private final BillNumberGenerator billNumberGenerator;
    private final ReceiptNumberGenerator receiptNumberGenerator;
    private final ObjectMapper objectMapper;

    @Override
    @Transactional
    public void run(String... args) {
        if (userRepository.count() > 0) {
            log.info("Database already seeded. Skipping initial data load.");
            return;
        }

        log.info("Seeding initial Electricity Board billing system data...");

        // 1. Create Admin User
        User admin = User.builder()
                .email("admin@eb.gov.in")
                .password(passwordEncoder.encode("Admin@123"))
                .fullName("System Administrator")
                .phone("9876543210")
                .role(RoleName.ROLE_ADMIN)
                .active(true)
                .build();
        userRepository.save(admin);

        // 2. Create Default Tariff Slabs
        seedTariffSlabs();

        // 3. Create Sample Customer 1 (Domestic)
        User custUser1 = User.builder()
                .email("customer1@gmail.com")
                .password(passwordEncoder.encode("Customer@123"))
                .fullName("Rajesh Kumar")
                .phone("9841012345")
                .role(RoleName.ROLE_CUSTOMER)
                .active(true)
                .build();
        userRepository.save(custUser1);

        Customer cust1 = Customer.builder()
                .customerNumber("CUST-100234")
                .user(custUser1)
                .fullName("Rajesh Kumar")
                .email("customer1@gmail.com")
                .phone("9841012345")
                .address("Plot 42, 3rd Cross Street, Gandhi Nagar")
                .city("Chennai")
                .state("Tamil Nadu")
                .pincode("600020")
                .build();
        customerRepository.save(cust1);

        Meter meter1 = Meter.builder()
                .meterNumber("MTR-10821")
                .customer(cust1)
                .connectionType(ConnectionType.DOMESTIC)
                .phaseType(PhaseType.SINGLE_PHASE)
                .sanctionedLoadKw(2.5)
                .status(MeterStatus.ACTIVE)
                .installationDate(LocalDate.now().minusMonths(6))
                .initialReading(1200.0)
                .currentReading(1840.0)
                .build();
        meterRepository.save(meter1);

        // 4. Create Sample Customer 2 (Domestic)
        User custUser2 = User.builder()
                .email("customer2@gmail.com")
                .password(passwordEncoder.encode("Customer@123"))
                .fullName("Priya Sharma")
                .phone("9940156789")
                .role(RoleName.ROLE_CUSTOMER)
                .active(true)
                .build();
        userRepository.save(custUser2);

        Customer cust2 = Customer.builder()
                .customerNumber("CUST-100567")
                .user(custUser2)
                .fullName("Priya Sharma")
                .email("customer2@gmail.com")
                .phone("9940156789")
                .address("15B, Sapphire Enclave, Indiranagar")
                .city("Bangalore")
                .state("Karnataka")
                .pincode("560038")
                .build();
        customerRepository.save(cust2);

        Meter meter2 = Meter.builder()
                .meterNumber("MTR-30492")
                .customer(cust2)
                .connectionType(ConnectionType.DOMESTIC)
                .phaseType(PhaseType.THREE_PHASE)
                .sanctionedLoadKw(4.0)
                .status(MeterStatus.ACTIVE)
                .installationDate(LocalDate.now().minusMonths(4))
                .initialReading(500.0)
                .currentReading(920.0)
                .build();
        meterRepository.save(meter2);

        // 5. Create Sample Customer 3 (Commercial)
        User custUser3 = User.builder()
                .email("billing@vertextech.com")
                .password(passwordEncoder.encode("Customer@123"))
                .fullName("Vertex Tech Solutions")
                .phone("9884011223")
                .role(RoleName.ROLE_CUSTOMER)
                .active(true)
                .build();
        userRepository.save(custUser3);

        Customer cust3 = Customer.builder()
                .customerNumber("CUST-200891")
                .user(custUser3)
                .fullName("Vertex Tech Solutions")
                .email("billing@vertextech.com")
                .phone("9884011223")
                .address("Tech Park 5, Outer Ring Road")
                .city("Hyderabad")
                .state("Telangana")
                .pincode("500081")
                .build();
        customerRepository.save(cust3);

        Meter meter3 = Meter.builder()
                .meterNumber("MTR-70815")
                .customer(cust3)
                .connectionType(ConnectionType.COMMERCIAL)
                .phaseType(PhaseType.THREE_PHASE)
                .sanctionedLoadKw(15.0)
                .status(MeterStatus.ACTIVE)
                .installationDate(LocalDate.now().minusMonths(8))
                .initialReading(3400.0)
                .currentReading(5200.0)
                .build();
        meterRepository.save(meter3);

        // 6. Create Historical Meter Readings, Bills & Payments for Customer 1
        createSampleBillsAndPayments(cust1, meter1, cust2, meter2, cust3, meter3);

        // 7. Create Sample Support Complaints
        createSampleComplaints(cust1, meter1, cust2, meter2);

        log.info("EB Billing System seed data created successfully!");
    }

    private void seedTariffSlabs() {
        // Domestic Slabs
        tariffSlabRepository.save(TariffSlab.builder()
                .connectionType(ConnectionType.DOMESTIC).fromUnit(0).toUnit(100).ratePerUnit(0.0).fixedCharge(50.0).taxPercentage(5.0).subsidyPerUnit(1.50)
                .description("Domestic Slab 1 (0-100 Free/Subsidized)").active(true).build());

        tariffSlabRepository.save(TariffSlab.builder()
                .connectionType(ConnectionType.DOMESTIC).fromUnit(100).toUnit(200).ratePerUnit(3.50).fixedCharge(50.0).taxPercentage(5.0).subsidyPerUnit(0.0)
                .description("Domestic Slab 2 (101-200 Units)").active(true).build());

        tariffSlabRepository.save(TariffSlab.builder()
                .connectionType(ConnectionType.DOMESTIC).fromUnit(200).toUnit(500).ratePerUnit(6.00).fixedCharge(50.0).taxPercentage(5.0).subsidyPerUnit(0.0)
                .description("Domestic Slab 3 (201-500 Units)").active(true).build());

        tariffSlabRepository.save(TariffSlab.builder()
                .connectionType(ConnectionType.DOMESTIC).fromUnit(500).toUnit(999999).ratePerUnit(8.50).fixedCharge(50.0).taxPercentage(5.0).subsidyPerUnit(0.0)
                .description("Domestic Slab 4 (>500 Units)").active(true).build());

        // Commercial Slabs
        tariffSlabRepository.save(TariffSlab.builder()
                .connectionType(ConnectionType.COMMERCIAL).fromUnit(0).toUnit(300).ratePerUnit(7.50).fixedCharge(150.0).taxPercentage(8.0).subsidyPerUnit(0.0)
                .description("Commercial Normal Slab (0-300 Units)").active(true).build());

        tariffSlabRepository.save(TariffSlab.builder()
                .connectionType(ConnectionType.COMMERCIAL).fromUnit(300).toUnit(999999).ratePerUnit(10.00).fixedCharge(150.0).taxPercentage(8.0).subsidyPerUnit(0.0)
                .description("Commercial High Consumption (>300 Units)").active(true).build());

        // Industrial Slabs
        tariffSlabRepository.save(TariffSlab.builder()
                .connectionType(ConnectionType.INDUSTRIAL).fromUnit(0).toUnit(1000).ratePerUnit(9.50).fixedCharge(300.0).taxPercentage(10.0).subsidyPerUnit(0.0)
                .description("Industrial HT Tier 1 (0-1000 Units)").active(true).build());

        tariffSlabRepository.save(TariffSlab.builder()
                .connectionType(ConnectionType.INDUSTRIAL).fromUnit(1000).toUnit(999999).ratePerUnit(12.00).fixedCharge(300.0).taxPercentage(10.0).subsidyPerUnit(0.0)
                .description("Industrial HT Tier 2 (>1000 Units)").active(true).build());
    }

    private void createSampleBillsAndPayments(Customer c1, Meter m1, Customer c2, Meter m2, Customer c3, Meter m3) {
        // Customer 1: Previous month bill (PAID)
        MeterReading r1Prev = MeterReading.builder()
                .meter(m1).previousReading(1200.0).currentReading(1550.0).unitsConsumed(350.0)
                .readingDate(LocalDate.now().minusMonths(1).withDayOfMonth(5)).billingMonth(formatMonth(LocalDate.now().minusMonths(1)))
                .recordedBy("Meter Reader Unit-4").notes("Routine inspection - OK").build();
        meterReadingRepository.save(r1Prev);

        BillBreakdownDto b1PrevBreakdown = calculationService.calculateBillBreakdown(m1, 350.0);
        Bill b1Prev = Bill.builder()
                .billNumber("EB-202607-10491")
                .customer(c1).meter(m1).meterReading(r1Prev)
                .billingMonth(formatMonth(LocalDate.now().minusMonths(1)))
                .billDate(LocalDate.now().minusMonths(1).withDayOfMonth(5))
                .dueDate(LocalDate.now().minusMonths(1).withDayOfMonth(20))
                .previousReading(1200.0).currentReading(1550.0).unitsConsumed(350.0)
                .energyCharges(b1PrevBreakdown.getEnergyCharges())
                .fixedCharges(b1PrevBreakdown.getFixedCharges())
                .taxAmount(b1PrevBreakdown.getTaxAmount())
                .subsidyAmount(b1PrevBreakdown.getSubsidyAmount())
                .totalAmount(b1PrevBreakdown.getTotalAmount())
                .paidAmount(b1PrevBreakdown.getTotalAmount())
                .balanceAmount(0.0)
                .status(BillStatus.PAID)
                .slabBreakdownJson(toJson(b1PrevBreakdown))
                .paidAt(LocalDateTime.now().minusDays(18))
                .build();
        billRepository.save(b1Prev);

        Payment p1 = Payment.builder()
                .transactionId("TXN-20260718-881")
                .receiptNumber("RCP-20260718-5021")
                .bill(b1Prev)
                .customer(c1)
                .amount(b1Prev.getTotalAmount())
                .paymentMethod(PaymentMethod.RAZORPAY_UPI)
                .paymentStatus(PaymentStatus.SUCCESS)
                .razorpayOrderId("order_Nf89d71a39f1")
                .razorpayPaymentId("pay_Nf89d99x904a")
                .remarks("Razorpay UPI Payment - Verified")
                .paidAt(LocalDateTime.now().minusDays(18))
                .build();
        paymentRepository.save(p1);

        // Customer 1: Current month bill (PENDING - Ready to pay!)
        MeterReading r1Curr = MeterReading.builder()
                .meter(m1).previousReading(1550.0).currentReading(1840.0).unitsConsumed(290.0)
                .readingDate(LocalDate.now().withDayOfMonth(2)).billingMonth(formatMonth(LocalDate.now()))
                .recordedBy("Meter Reader Unit-4").notes("Normal domestic usage").build();
        meterReadingRepository.save(r1Curr);

        BillBreakdownDto b1CurrBreakdown = calculationService.calculateBillBreakdown(m1, 290.0);
        Bill b1Curr = Bill.builder()
                .billNumber("EB-202608-20188")
                .customer(c1).meter(m1).meterReading(r1Curr)
                .billingMonth(formatMonth(LocalDate.now()))
                .billDate(LocalDate.now().withDayOfMonth(2))
                .dueDate(LocalDate.now().plusDays(10))
                .previousReading(1550.0).currentReading(1840.0).unitsConsumed(290.0)
                .energyCharges(b1CurrBreakdown.getEnergyCharges())
                .fixedCharges(b1CurrBreakdown.getFixedCharges())
                .taxAmount(b1CurrBreakdown.getTaxAmount())
                .subsidyAmount(b1CurrBreakdown.getSubsidyAmount())
                .totalAmount(b1CurrBreakdown.getTotalAmount())
                .paidAmount(0.0)
                .balanceAmount(b1CurrBreakdown.getTotalAmount())
                .status(BillStatus.PENDING)
                .slabBreakdownJson(toJson(b1CurrBreakdown))
                .build();
        billRepository.save(b1Curr);

        // Customer 2: Current month bill (PENDING)
        MeterReading r2Curr = MeterReading.builder()
                .meter(m2).previousReading(500.0).currentReading(920.0).unitsConsumed(420.0)
                .readingDate(LocalDate.now().withDayOfMonth(3)).billingMonth(formatMonth(LocalDate.now()))
                .recordedBy("Meter Reader Unit-2").notes("Sub-urban load").build();
        meterReadingRepository.save(r2Curr);

        BillBreakdownDto b2Breakdown = calculationService.calculateBillBreakdown(m2, 420.0);
        Bill b2 = Bill.builder()
                .billNumber("EB-202608-30944")
                .customer(c2).meter(m2).meterReading(r2Curr)
                .billingMonth(formatMonth(LocalDate.now()))
                .billDate(LocalDate.now().withDayOfMonth(3))
                .dueDate(LocalDate.now().plusDays(11))
                .previousReading(500.0).currentReading(920.0).unitsConsumed(420.0)
                .energyCharges(b2Breakdown.getEnergyCharges())
                .fixedCharges(b2Breakdown.getFixedCharges())
                .taxAmount(b2Breakdown.getTaxAmount())
                .subsidyAmount(b2Breakdown.getSubsidyAmount())
                .totalAmount(b2Breakdown.getTotalAmount())
                .paidAmount(0.0)
                .balanceAmount(b2Breakdown.getTotalAmount())
                .status(BillStatus.PENDING)
                .slabBreakdownJson(toJson(b2Breakdown))
                .build();
        billRepository.save(b2);

        // Customer 3: Commercial bill (PAID)
        MeterReading r3Curr = MeterReading.builder()
                .meter(m3).previousReading(3400.0).currentReading(5200.0).unitsConsumed(1800.0)
                .readingDate(LocalDate.now().minusMonths(1).withDayOfMonth(1)).billingMonth(formatMonth(LocalDate.now().minusMonths(1)))
                .recordedBy("Commercial Inspector").notes("Tech park server room").build();
        meterReadingRepository.save(r3Curr);

        BillBreakdownDto b3Breakdown = calculationService.calculateBillBreakdown(m3, 1800.0);
        Bill b3 = Bill.builder()
                .billNumber("EB-202607-40811")
                .customer(c3).meter(m3).meterReading(r3Curr)
                .billingMonth(formatMonth(LocalDate.now().minusMonths(1)))
                .billDate(LocalDate.now().minusMonths(1).withDayOfMonth(1))
                .dueDate(LocalDate.now().minusMonths(1).withDayOfMonth(16))
                .previousReading(3400.0).currentReading(5200.0).unitsConsumed(1800.0)
                .energyCharges(b3Breakdown.getEnergyCharges())
                .fixedCharges(b3Breakdown.getFixedCharges())
                .taxAmount(b3Breakdown.getTaxAmount())
                .subsidyAmount(b3Breakdown.getSubsidyAmount())
                .totalAmount(b3Breakdown.getTotalAmount())
                .paidAmount(b3Breakdown.getTotalAmount())
                .balanceAmount(0.0)
                .status(BillStatus.PAID)
                .slabBreakdownJson(toJson(b3Breakdown))
                .paidAt(LocalDateTime.now().minusDays(25))
                .build();
        billRepository.save(b3);

        Payment p3 = Payment.builder()
                .transactionId("TXN-20260710-992")
                .receiptNumber("RCP-20260710-8840")
                .bill(b3)
                .customer(c3)
                .amount(b3.getTotalAmount())
                .paymentMethod(PaymentMethod.RAZORPAY_NETBANKING)
                .paymentStatus(PaymentStatus.SUCCESS)
                .razorpayOrderId("order_Kj99104fa2")
                .razorpayPaymentId("pay_Kj992019ab")
                .remarks("Corporate NetBanking - Auto Cleared")
                .paidAt(LocalDateTime.now().minusDays(25))
                .build();
        paymentRepository.save(p3);
    }

    private void createSampleComplaints(Customer c1, Meter m1, Customer c2, Meter m2) {
        complaintRepository.save(Complaint.builder()
                .ticketNumber("TKT-202608-1001")
                .customer(c1)
                .meter(m1)
                .category(ComplaintCategory.METER_FAULT)
                .subject("Digital meter display flickering")
                .description("The LCD screen on the meter flickers intermittently during daytime.")
                .priority("MEDIUM")
                .status(ComplaintStatus.IN_PROGRESS)
                .adminRemarks("Technician dispatched for physical terminal check.")
                .build());

        complaintRepository.save(Complaint.builder()
                .ticketNumber("TKT-202607-9024")
                .customer(c2)
                .meter(m2)
                .category(ComplaintCategory.BILL_DISCREPANCY)
                .subject("Tariff slab clarification for monsoon season")
                .description("Requested details on how solar net-metering subsidy applies to domestic slab 2.")
                .priority("LOW")
                .status(ComplaintStatus.RESOLVED)
                .adminRemarks("Explained subsidy calculation over phone. Resolved.")
                .resolvedAt(LocalDateTime.now().minusDays(5))
                .build());
    }

    private String formatMonth(LocalDate date) {
        return date.getYear() + "-" + String.format("%02d", date.getMonthValue());
    }

    private String toJson(Object obj) {
        try {
            return objectMapper.writeValueAsString(obj);
        } catch (Exception e) {
            return "{}";
        }
    }
}
