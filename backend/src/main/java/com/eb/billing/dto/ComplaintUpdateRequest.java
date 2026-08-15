package com.eb.billing.dto;

import com.eb.billing.enums.ComplaintStatus;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class ComplaintUpdateRequest {
    @NotNull(message = "Status is required")
    private ComplaintStatus status;

    private String adminRemarks;
}
