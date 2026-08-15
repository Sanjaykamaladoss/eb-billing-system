package com.eb.billing.controller;

import com.eb.billing.dto.ApiResponse;
import com.eb.billing.dto.BillDto;
import com.eb.billing.dto.BillGenerationRequest;
import com.eb.billing.dto.CustomerDto;
import com.eb.billing.enums.BillStatus;
import com.eb.billing.security.UserPrincipal;
import com.eb.billing.service.BillService;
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
@RequestMapping("/api/bills")
@RequiredArgsConstructor
@Tag(name = "Bill Management", description = "Endpoints for electricity bill generation, calculation, and querying")
public class BillController {

    private final BillService billService;
    private final CustomerService customerService;

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Get all bills (Admin only)")
    public ResponseEntity<ApiResponse<List<BillDto>>> getAllBills() {
        List<BillDto> bills = billService.getAllBills();
        return ResponseEntity.ok(ApiResponse.success(bills));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('CUSTOMER')")
    @Operation(summary = "Get bill by ID with full slab breakdown")
    public ResponseEntity<ApiResponse<BillDto>> getBillById(@PathVariable Long id) {
        BillDto bill = billService.getBillById(id);
        return ResponseEntity.ok(ApiResponse.success(bill));
    }

    @GetMapping("/number/{billNumber}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('CUSTOMER')")
    @Operation(summary = "Get bill by unique bill number")
    public ResponseEntity<ApiResponse<BillDto>> getBillByNumber(@PathVariable String billNumber) {
        BillDto bill = billService.getBillByBillNumber(billNumber);
        return ResponseEntity.ok(ApiResponse.success(bill));
    }

    @GetMapping("/customer/{customerId}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Get bills for a customer (Admin only)")
    public ResponseEntity<ApiResponse<List<BillDto>>> getBillsByCustomer(@PathVariable Long customerId) {
        List<BillDto> bills = billService.getBillsByCustomerId(customerId);
        return ResponseEntity.ok(ApiResponse.success(bills));
    }

    @GetMapping("/my-bills")
    @PreAuthorize("hasRole('CUSTOMER')")
    @Operation(summary = "Get all bills belonging to logged-in customer")
    public ResponseEntity<ApiResponse<List<BillDto>>> getMyBills(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @RequestParam(required = false) BillStatus status) {

        CustomerDto customer = customerService.getCustomerByUserId(userPrincipal.getId());
        List<BillDto> bills;
        if (status != null) {
            bills = billService.getBillsByCustomerIdAndStatus(customer.getId(), status);
        } else {
            bills = billService.getBillsByCustomerId(customer.getId());
        }
        return ResponseEntity.ok(ApiResponse.success(bills));
    }

    @PostMapping("/generate")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Generate electricity bill for a meter and month (Admin only)")
    public ResponseEntity<ApiResponse<BillDto>> generateBill(@Valid @RequestBody BillGenerationRequest request) {
        BillDto bill = billService.generateBill(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(bill, "Bill generated successfully"));
    }

    @PostMapping("/batch-generate")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Generate bills for all active meters for a billing month (Admin only)")
    public ResponseEntity<ApiResponse<List<BillDto>>> generateMonthlyBatchBills(@RequestParam String billingMonth) {
        List<BillDto> bills = billService.generateMonthlyBillsForActiveMeters(billingMonth);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(bills, "Batch bills generated: " + bills.size()));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Update bill status (Admin only)")
    public ResponseEntity<ApiResponse<BillDto>> updateBillStatus(@PathVariable Long id, @RequestParam BillStatus status) {
        BillDto bill = billService.updateBillStatus(id, status);
        return ResponseEntity.ok(ApiResponse.success(bill, "Bill status updated to " + status));
    }
}
