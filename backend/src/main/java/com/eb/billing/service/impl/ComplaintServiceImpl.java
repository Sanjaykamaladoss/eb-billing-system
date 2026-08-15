package com.eb.billing.service.impl;

import com.eb.billing.dto.ComplaintCreateRequest;
import com.eb.billing.dto.ComplaintDto;
import com.eb.billing.dto.ComplaintUpdateRequest;
import com.eb.billing.entity.Complaint;
import com.eb.billing.entity.Customer;
import com.eb.billing.entity.Meter;
import com.eb.billing.enums.ComplaintStatus;
import com.eb.billing.exception.ResourceNotFoundException;
import com.eb.billing.repository.ComplaintRepository;
import com.eb.billing.repository.CustomerRepository;
import com.eb.billing.repository.MeterRepository;
import com.eb.billing.service.ComplaintService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.concurrent.ThreadLocalRandom;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ComplaintServiceImpl implements ComplaintService {

    private final ComplaintRepository complaintRepository;
    private final CustomerRepository customerRepository;
    private final MeterRepository meterRepository;

    @Override
    @Transactional(readOnly = true)
    public List<ComplaintDto> getAllComplaints() {
        return complaintRepository.findAllByOrderByCreatedAtDesc()
                .stream().map(this::mapToDto).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<ComplaintDto> getComplaintsByCustomerId(Long customerId) {
        return complaintRepository.findByCustomerIdOrderByCreatedAtDesc(customerId)
                .stream().map(this::mapToDto).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public ComplaintDto getComplaintById(Long id) {
        Complaint complaint = complaintRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Complaint", "id", id));
        return mapToDto(complaint);
    }

    @Override
    @Transactional
    public ComplaintDto createComplaint(Long customerId, ComplaintCreateRequest request) {
        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer", "id", customerId));

        Meter meter = null;
        if (request.getMeterId() != null) {
            meter = meterRepository.findById(request.getMeterId()).orElse(null);
        }

        String ticketNumber = "TKT-" + LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMM")) + "-" + ThreadLocalRandom.current().nextInt(1000, 9999);

        Complaint complaint = Complaint.builder()
                .ticketNumber(ticketNumber)
                .customer(customer)
                .meter(meter)
                .category(request.getCategory())
                .subject(request.getSubject())
                .description(request.getDescription())
                .priority(request.getPriority() != null ? request.getPriority() : "MEDIUM")
                .status(ComplaintStatus.OPEN)
                .build();

        Complaint saved = complaintRepository.save(complaint);
        return mapToDto(saved);
    }

    @Override
    @Transactional
    public ComplaintDto updateComplaint(Long id, ComplaintUpdateRequest request) {
        Complaint complaint = complaintRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Complaint", "id", id));

        complaint.setStatus(request.getStatus());
        if (request.getAdminRemarks() != null) {
            complaint.setAdminRemarks(request.getAdminRemarks());
        }

        if (request.getStatus() == ComplaintStatus.RESOLVED || request.getStatus() == ComplaintStatus.REJECTED) {
            complaint.setResolvedAt(LocalDateTime.now());
        }

        Complaint updated = complaintRepository.save(complaint);
        return mapToDto(updated);
    }

    private ComplaintDto mapToDto(Complaint complaint) {
        return ComplaintDto.builder()
                .id(complaint.getId())
                .ticketNumber(complaint.getTicketNumber())
                .customerId(complaint.getCustomer().getId())
                .customerNumber(complaint.getCustomer().getCustomerNumber())
                .customerName(complaint.getCustomer().getFullName())
                .customerEmail(complaint.getCustomer().getEmail())
                .customerPhone(complaint.getCustomer().getPhone())
                .meterId(complaint.getMeter() != null ? complaint.getMeter().getId() : null)
                .meterNumber(complaint.getMeter() != null ? complaint.getMeter().getMeterNumber() : "N/A")
                .category(complaint.getCategory())
                .subject(complaint.getSubject())
                .description(complaint.getDescription())
                .status(complaint.getStatus())
                .priority(complaint.getPriority())
                .adminRemarks(complaint.getAdminRemarks())
                .createdAt(complaint.getCreatedAt())
                .resolvedAt(complaint.getResolvedAt())
                .build();
    }
}
