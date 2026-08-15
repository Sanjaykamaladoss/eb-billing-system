package com.eb.billing.util;

import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.concurrent.ThreadLocalRandom;

@Component
public class ReceiptNumberGenerator {

    public String generateReceiptNumber() {
        String datePart = LocalDate.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        int randomPart = ThreadLocalRandom.current().nextInt(1000, 9999);
        return "RCP-" + datePart + "-" + randomPart;
    }

    public String generateTransactionId() {
        String datePart = LocalDate.now().format(DateTimeFormatter.ofPattern("yyyyMMddHHmmss"));
        int randomPart = ThreadLocalRandom.current().nextInt(100, 999);
        return "TXN-" + datePart + "-" + randomPart;
    }
}
