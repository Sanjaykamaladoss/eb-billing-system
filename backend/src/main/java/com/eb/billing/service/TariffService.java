package com.eb.billing.service;

import com.eb.billing.dto.TariffSlabDto;
import com.eb.billing.entity.TariffSlab;
import com.eb.billing.enums.ConnectionType;

import java.util.List;

public interface TariffService {
    List<TariffSlabDto> getAllTariffs();
    List<TariffSlabDto> getTariffsByConnectionType(ConnectionType connectionType);
    TariffSlabDto getTariffById(Long id);
    TariffSlabDto createTariff(TariffSlabDto dto);
    TariffSlabDto updateTariff(Long id, TariffSlabDto dto);
    void deleteTariff(Long id);
    List<TariffSlab> getActiveSlabsForConnection(ConnectionType connectionType);
}
