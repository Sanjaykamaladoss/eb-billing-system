package com.eb.billing.controller;

import com.eb.billing.dto.ApiResponse;
import com.eb.billing.dto.DashboardStatsDto;
import com.eb.billing.service.AdminService;
import com.eb.billing.service.BillService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
@Tag(name = "Admin Operations", description = "Endpoints for executive dashboard analytics and utility administrative operations")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final AdminService adminService;
    private final BillService billService;

    @GetMapping("/dashboard-stats")
    @Operation(summary = "Get aggregated system statistics, revenue, and trends (Admin only)")
    public ResponseEntity<ApiResponse<DashboardStatsDto>> getDashboardStats() {
        DashboardStatsDto stats = adminService.getDashboardStats();
        return ResponseEntity.ok(ApiResponse.success(stats));
    }

    @PostMapping("/check-overdue")
    @Operation(summary = "Trigger overdue bill fine check and status update (Admin only)")
    public ResponseEntity<ApiResponse<String>> checkOverdue() {
        billService.checkAndApplyOverdueFines();
        return ResponseEntity.ok(ApiResponse.success("Overdue check completed successfully"));
    }
}
