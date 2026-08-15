package com.eb.billing.service;

import com.eb.billing.dto.CustomerCreateRequest;
import com.eb.billing.dto.CustomerDto;

import java.util.List;

public interface CustomerService {
    List<CustomerDto> getAllCustomers();
    CustomerDto getCustomerById(Long id);
    CustomerDto getCustomerByUserId(Long userId);
    CustomerDto getCustomerByCustomerNumber(String customerNumber);
    CustomerDto createCustomer(CustomerCreateRequest request);
    CustomerDto updateCustomer(Long id, CustomerCreateRequest request);
    void deleteCustomer(Long id);
}
