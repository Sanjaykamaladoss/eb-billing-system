package com.eb.billing.util;

import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.concurrent.ThreadLocalRandom;

@Component
public class BillNumberGenerator {

    public String generateBillNumber() {
        String datePart = LocalDate.now().format(DateTimeFormatter.ofPattern("yyyyMM"));
        int randomPart = ThreadLocalRandom.current().nextInt(10000, 99999);
        return "EB-" + datePart + "-" + randomPart;
    }
}
