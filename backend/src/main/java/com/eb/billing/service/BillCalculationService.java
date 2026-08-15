package com.eb.billing.service;

import com.eb.billing.dto.BillBreakdownDto;
import com.eb.billing.entity.Meter;

public interface BillCalculationService {
    BillBreakdownDto calculateBillBreakdown(Meter meter, double unitsConsumed);
}
