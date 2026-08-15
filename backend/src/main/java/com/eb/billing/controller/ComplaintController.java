package com.eb.billing.controller;

import com.eb.billing.dto.*;
import com.eb.billing.security.UserPrincipal;
import com.eb.billing.service.ComplaintService;
import com.eb.billing.service.CustomerService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/complaints")
@RequiredArgsConstructor
@Tag(name = "Complaints & Support", description = "Endpoints for customer support tickets, meter issue reports, and admin resolution")
public class ComplaintController {

    private final ComplaintService complaintService;
    private final CustomerService customerService;

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Get all complaints (Admin only)")
    public ResponseEntity<ApiResponse<List<ComplaintDto>>> getAllComplaints() {
        List<ComplaintDto> complaints = complaintService.getAllComplaints();
        return ResponseEntity.ok(ApiResponse.success(complaints));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('CUSTOMER')")
    @Operation(summary = "Get complaint details by ID")
    public ResponseEntity<ApiResponse<ComplaintDto>> getComplaintById(@PathVariable Long id) {
        ComplaintDto complaint = complaintService.getComplaintById(id);
        return ResponseEntity.ok(ApiResponse.success(complaint));
    }

    @GetMapping("/my-complaints")
    @PreAuthorize("hasRole('CUSTOMER')")
    @Operation(summary = "Get all complaints submitted by logged-in customer")
    public ResponseEntity<ApiResponse<List<ComplaintDto>>> getMyComplaints(@AuthenticationPrincipal UserPrincipal userPrincipal) {
        CustomerDto customer = customerService.getCustomerByUserId(userPrincipal.getId());
        List<ComplaintDto> complaints = complaintService.getComplaintsByCustomerId(customer.getId());
        return ResponseEntity.ok(ApiResponse.success(complaints));
    }

    @PostMapping
    @PreAuthorize("hasRole('CUSTOMER')")
    @Operation(summary = "Submit a new service complaint / issue ticket (Customer)")
    public ResponseEntity<ApiResponse<ComplaintDto>> createComplaint(
            @Valid @RequestBody ComplaintCreateRequest request,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {

        CustomerDto customer = customerService.getCustomerByUserId(userPrincipal.getId());
        ComplaintDto complaint = complaintService.createComplaint(customer.getId(), request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(complaint, "Complaint registered successfully. Ticket: " + complaint.getTicketNumber()));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Update complaint status and admin remarks (Admin only)")
    public ResponseEntity<ApiResponse<ComplaintDto>> updateComplaintStatus(
            @PathVariable Long id,
            @Valid @RequestBody ComplaintUpdateRequest request) {

        ComplaintDto updated = complaintService.updateComplaint(id, request);
        return ResponseEntity.ok(ApiResponse.success(updated, "Complaint status updated successfully"));
    }
}
