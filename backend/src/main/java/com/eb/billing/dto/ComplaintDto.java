package com.eb.billing.dto;

import com.eb.billing.enums.ComplaintCategory;
import com.eb.billing.enums.ComplaintStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ComplaintDto {
    private Long id;
    private String ticketNumber;
    private Long customerId;
    private String customerNumber;
    private String customerName;
    private String customerEmail;
    private String customerPhone;
    private Long meterId;
    private String meterNumber;
    private ComplaintCategory category;
    private String subject;
    private String description;
    private ComplaintStatus status;
    private String priority;
    private String adminRemarks;
    private LocalDateTime createdAt;
    private LocalDateTime resolvedAt;
}
