package com.eb.billing.controller;

import com.eb.billing.dto.ApiResponse;
import com.eb.billing.dto.MeterReadingDto;
import com.eb.billing.dto.MeterReadingRequest;
import com.eb.billing.security.UserPrincipal;
import com.eb.billing.service.MeterReadingService;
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
@RequestMapping("/api/meter-readings")
@RequiredArgsConstructor
@Tag(name = "Meter Readings", description = "Endpoints for recording and querying periodic meter readings")
public class MeterReadingController {

    private final MeterReadingService meterReadingService;

    @GetMapping("/meter/{meterId}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('CUSTOMER')")
    @Operation(summary = "Get reading history for a meter")
    public ResponseEntity<ApiResponse<List<MeterReadingDto>>> getReadingsByMeter(@PathVariable Long meterId) {
        List<MeterReadingDto> readings = meterReadingService.getReadingsByMeterId(meterId);
        return ResponseEntity.ok(ApiResponse.success(readings));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('CUSTOMER')")
    @Operation(summary = "Get specific reading by ID")
    public ResponseEntity<ApiResponse<MeterReadingDto>> getReadingById(@PathVariable Long id) {
        MeterReadingDto reading = meterReadingService.getReadingById(id);
        return ResponseEntity.ok(ApiResponse.success(reading));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Record a new meter reading and optionally auto-generate electricity bill (Admin only)")
    public ResponseEntity<ApiResponse<MeterReadingDto>> recordReading(
            @Valid @RequestBody MeterReadingRequest request,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {

        String recordedBy = userPrincipal != null ? userPrincipal.getFullName() : "Admin";
        MeterReadingDto reading = meterReadingService.recordReading(request, recordedBy);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(reading, "Meter reading recorded successfully"));
    }
}
