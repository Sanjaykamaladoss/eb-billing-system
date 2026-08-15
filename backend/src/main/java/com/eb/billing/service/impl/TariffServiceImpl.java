package com.eb.billing.service.impl;

import com.eb.billing.dto.TariffSlabDto;
import com.eb.billing.entity.TariffSlab;
import com.eb.billing.enums.ConnectionType;
import com.eb.billing.exception.ResourceNotFoundException;
import com.eb.billing.repository.TariffSlabRepository;
import com.eb.billing.service.TariffService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class TariffServiceImpl implements TariffService {

    private final TariffSlabRepository tariffSlabRepository;

    @Override
    @Transactional(readOnly = true)
    public List<TariffSlabDto> getAllTariffs() {
        return tariffSlabRepository.findAllByOrderByConnectionTypeAscFromUnitAsc()
                .stream().map(this::mapToDto).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<TariffSlabDto> getTariffsByConnectionType(ConnectionType connectionType) {
        return tariffSlabRepository.findByConnectionTypeAndActiveTrueOrderByFromUnitAsc(connectionType)
                .stream().map(this::mapToDto).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public TariffSlabDto getTariffById(Long id) {
        TariffSlab slab = tariffSlabRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("TariffSlab", "id", id));
        return mapToDto(slab);
    }

    @Override
    @Transactional
    public TariffSlabDto createTariff(TariffSlabDto dto) {
        TariffSlab slab = TariffSlab.builder()
                .connectionType(dto.getConnectionType())
                .fromUnit(dto.getFromUnit())
                .toUnit(dto.getToUnit())
                .ratePerUnit(dto.getRatePerUnit())
                .fixedCharge(dto.getFixedCharge() != null ? dto.getFixedCharge() : 0.0)
                .taxPercentage(dto.getTaxPercentage() != null ? dto.getTaxPercentage() : 5.0)
                .subsidyPerUnit(dto.getSubsidyPerUnit() != null ? dto.getSubsidyPerUnit() : 0.0)
                .description(dto.getDescription())
                .active(dto.isActive())
                .build();
        TariffSlab saved = tariffSlabRepository.save(slab);
        return mapToDto(saved);
    }

    @Override
    @Transactional
    public TariffSlabDto updateTariff(Long id, TariffSlabDto dto) {
        TariffSlab slab = tariffSlabRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("TariffSlab", "id", id));

        slab.setConnectionType(dto.getConnectionType());
        slab.setFromUnit(dto.getFromUnit());
        slab.setToUnit(dto.getToUnit());
        slab.setRatePerUnit(dto.getRatePerUnit());
        if (dto.getFixedCharge() != null) slab.setFixedCharge(dto.getFixedCharge());
        if (dto.getTaxPercentage() != null) slab.setTaxPercentage(dto.getTaxPercentage());
        if (dto.getSubsidyPerUnit() != null) slab.setSubsidyPerUnit(dto.getSubsidyPerUnit());
        slab.setDescription(dto.getDescription());
        slab.setActive(dto.isActive());

        TariffSlab updated = tariffSlabRepository.save(slab);
        return mapToDto(updated);
    }

    @Override
    @Transactional
    public void deleteTariff(Long id) {
        TariffSlab slab = tariffSlabRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("TariffSlab", "id", id));
        tariffSlabRepository.delete(slab);
    }

    @Override
    @Transactional(readOnly = true)
    public List<TariffSlab> getActiveSlabsForConnection(ConnectionType connectionType) {
        return tariffSlabRepository.findByConnectionTypeAndActiveTrueOrderByFromUnitAsc(connectionType);
    }

    private TariffSlabDto mapToDto(TariffSlab slab) {
        return TariffSlabDto.builder()
                .id(slab.getId())
                .connectionType(slab.getConnectionType())
                .fromUnit(slab.getFromUnit())
                .toUnit(slab.getToUnit())
                .ratePerUnit(slab.getRatePerUnit())
                .fixedCharge(slab.getFixedCharge())
                .taxPercentage(slab.getTaxPercentage())
                .subsidyPerUnit(slab.getSubsidyPerUnit())
                .description(slab.getDescription())
                .active(slab.isActive())
                .build();
    }
}
