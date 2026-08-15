package com.eb.billing.controller;

import com.eb.billing.dto.ApiResponse;
import com.eb.billing.dto.CustomerDto;
import com.eb.billing.dto.MeterCreateRequest;
import com.eb.billing.dto.MeterDto;
import com.eb.billing.security.UserPrincipal;
import com.eb.billing.service.CustomerService;
import com.eb.billing.service.MeterService;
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
@RequestMapping("/api/meters")
@RequiredArgsConstructor
@Tag(name = "Meter Management", description = "Endpoints for meter installation, details, and status updates")
public class MeterController {

    private final MeterService meterService;
    private final CustomerService customerService;

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Get all meters (Admin only)")
    public ResponseEntity<ApiResponse<List<MeterDto>>> getAllMeters() {
        List<MeterDto> meters = meterService.getAllMeters();
        return ResponseEntity.ok(ApiResponse.success(meters));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('CUSTOMER')")
    @Operation(summary = "Get meter by ID")
    public ResponseEntity<ApiResponse<MeterDto>> getMeterById(@PathVariable Long id) {
        MeterDto meter = meterService.getMeterById(id);
        return ResponseEntity.ok(ApiResponse.success(meter));
    }

    @GetMapping("/customer/{customerId}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('CUSTOMER')")
    @Operation(summary = "Get all meters of a customer")
    public ResponseEntity<ApiResponse<List<MeterDto>>> getMetersByCustomer(@PathVariable Long customerId) {
        List<MeterDto> meters = meterService.getMetersByCustomerId(customerId);
        return ResponseEntity.ok(ApiResponse.success(meters));
    }

    @GetMapping("/my-meters")
    @PreAuthorize("hasRole('CUSTOMER')")
    @Operation(summary = "Get meters belonging to logged-in customer")
    public ResponseEntity<ApiResponse<List<MeterDto>>> getMyMeters(@AuthenticationPrincipal UserPrincipal userPrincipal) {
        CustomerDto customer = customerService.getCustomerByUserId(userPrincipal.getId());
        List<MeterDto> meters = meterService.getMetersByCustomerId(customer.getId());
        return ResponseEntity.ok(ApiResponse.success(meters));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Register/Install a new meter (Admin only)")
    public ResponseEntity<ApiResponse<MeterDto>> createMeter(@Valid @RequestBody MeterCreateRequest request) {
        MeterDto meter = meterService.createMeter(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(meter, "Meter installed successfully"));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Update meter status (Admin only)")
    public ResponseEntity<ApiResponse<MeterDto>> updateMeterStatus(@PathVariable Long id, @RequestParam String status) {
        MeterDto meter = meterService.updateMeterStatus(id, status);
        return ResponseEntity.ok(ApiResponse.success(meter, "Meter status updated"));
    }
}
