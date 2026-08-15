package com.eb.billing.controller;

import com.eb.billing.dto.ApiResponse;
import com.eb.billing.dto.TariffSlabDto;
import com.eb.billing.enums.ConnectionType;
import com.eb.billing.service.TariffService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tariffs")
@RequiredArgsConstructor
@Tag(name = "Tariff & Slabs", description = "Endpoints for viewing and configuring electricity rate slabs")
public class TariffController {

    private final TariffService tariffService;

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Get all tariff slabs across all connection types (Admin only)")
    public ResponseEntity<ApiResponse<List<TariffSlabDto>>> getAllTariffs() {
        List<TariffSlabDto> slabs = tariffService.getAllTariffs();
        return ResponseEntity.ok(ApiResponse.success(slabs));
    }

    @GetMapping("/active")
    @Operation(summary = "Get active tariff slabs for a connection type (Public)")
    public ResponseEntity<ApiResponse<List<TariffSlabDto>>> getActiveTariffs(
            @RequestParam(defaultValue = "DOMESTIC") ConnectionType connectionType) {
        List<TariffSlabDto> slabs = tariffService.getTariffsByConnectionType(connectionType);
        return ResponseEntity.ok(ApiResponse.success(slabs));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Get tariff slab by ID (Admin only)")
    public ResponseEntity<ApiResponse<TariffSlabDto>> getTariffById(@PathVariable Long id) {
        TariffSlabDto slab = tariffService.getTariffById(id);
        return ResponseEntity.ok(ApiResponse.success(slab));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Create a new tariff slab (Admin only)")
    public ResponseEntity<ApiResponse<TariffSlabDto>> createTariff(@Valid @RequestBody TariffSlabDto dto) {
        TariffSlabDto created = tariffService.createTariff(dto);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(created, "Tariff slab created successfully"));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Update an existing tariff slab (Admin only)")
    public ResponseEntity<ApiResponse<TariffSlabDto>> updateTariff(@PathVariable Long id, @Valid @RequestBody TariffSlabDto dto) {
        TariffSlabDto updated = tariffService.updateTariff(id, dto);
        return ResponseEntity.ok(ApiResponse.success(updated, "Tariff slab updated successfully"));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Delete a tariff slab (Admin only)")
    public ResponseEntity<ApiResponse<Void>> deleteTariff(@PathVariable Long id) {
        tariffService.deleteTariff(id);
        return ResponseEntity.ok(ApiResponse.success(null, "Tariff slab deleted"));
    }
}
