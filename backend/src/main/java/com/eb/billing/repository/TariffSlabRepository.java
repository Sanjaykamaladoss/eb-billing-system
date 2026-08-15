package com.eb.billing.repository;

import com.eb.billing.entity.TariffSlab;
import com.eb.billing.enums.ConnectionType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TariffSlabRepository extends JpaRepository<TariffSlab, Long> {
    List<TariffSlab> findByConnectionTypeAndActiveTrueOrderByFromUnitAsc(ConnectionType connectionType);
    List<TariffSlab> findByConnectionTypeOrderByFromUnitAsc(ConnectionType connectionType);
    List<TariffSlab> findAllByOrderByConnectionTypeAscFromUnitAsc();
}
