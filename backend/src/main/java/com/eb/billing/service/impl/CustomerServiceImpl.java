package com.eb.billing.service.impl;

import com.eb.billing.dto.CustomerCreateRequest;
import com.eb.billing.dto.CustomerDto;
import com.eb.billing.dto.MeterDto;
import com.eb.billing.entity.Customer;
import com.eb.billing.entity.User;
import com.eb.billing.enums.RoleName;
import com.eb.billing.exception.BadRequestException;
import com.eb.billing.exception.ResourceNotFoundException;
import com.eb.billing.repository.CustomerRepository;
import com.eb.billing.repository.UserRepository;
import com.eb.billing.service.CustomerService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.concurrent.ThreadLocalRandom;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CustomerServiceImpl implements CustomerService {

    private final CustomerRepository customerRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional(readOnly = true)
    public List<CustomerDto> getAllCustomers() {
        return customerRepository.findAllWithMeters()
                .stream().map(this::mapToDto).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public CustomerDto getCustomerById(Long id) {
        Customer customer = customerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Customer", "id", id));
        return mapToDto(customer);
    }

    @Override
    @Transactional(readOnly = true)
    public CustomerDto getCustomerByUserId(Long userId) {
        Customer customer = customerRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer", "userId", userId));
        return mapToDto(customer);
    }

    @Override
    @Transactional(readOnly = true)
    public CustomerDto getCustomerByCustomerNumber(String customerNumber) {
        Customer customer = customerRepository.findByCustomerNumber(customerNumber)
                .orElseThrow(() -> new ResourceNotFoundException("Customer", "customerNumber", customerNumber));
        return mapToDto(customer);
    }

    @Override
    @Transactional
    public CustomerDto createCustomer(CustomerCreateRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new BadRequestException("Email is already in use: " + request.getEmail());
        }

        String rawPassword = (request.getPassword() != null && !request.getPassword().trim().isEmpty())
                ? request.getPassword()
                : "EbCustomer@" + ThreadLocalRandom.current().nextInt(1000, 9999);

        User user = User.builder()
                .email(request.getEmail())
                .password(passwordEncoder.encode(rawPassword))
                .fullName(request.getFullName())
                .phone(request.getPhone())
                .role(RoleName.ROLE_CUSTOMER)
                .active(true)
                .build();
        User savedUser = userRepository.save(user);

        String custNumber = "CUST-" + ThreadLocalRandom.current().nextInt(100000, 999999);
        while (customerRepository.existsByCustomerNumber(custNumber)) {
            custNumber = "CUST-" + ThreadLocalRandom.current().nextInt(100000, 999999);
        }

        Customer customer = Customer.builder()
                .customerNumber(custNumber)
                .user(savedUser)
                .fullName(request.getFullName())
                .email(request.getEmail())
                .phone(request.getPhone())
                .address(request.getAddress())
                .city(request.getCity())
                .state(request.getState())
                .pincode(request.getPincode())
                .build();

        Customer savedCustomer = customerRepository.save(customer);
        return mapToDto(savedCustomer);
    }

    @Override
    @Transactional
    public CustomerDto updateCustomer(Long id, CustomerCreateRequest request) {
        Customer customer = customerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Customer", "id", id));

        customer.setFullName(request.getFullName());
        customer.setPhone(request.getPhone());
        customer.setAddress(request.getAddress());
        customer.setCity(request.getCity());
        customer.setState(request.getState());
        customer.setPincode(request.getPincode());

        if (customer.getUser() != null) {
            customer.getUser().setFullName(request.getFullName());
            customer.getUser().setPhone(request.getPhone());
        }

        Customer updated = customerRepository.save(customer);
        return mapToDto(updated);
    }

    @Override
    @Transactional
    public void deleteCustomer(Long id) {
        Customer customer = customerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Customer", "id", id));

        User user = customer.getUser();
        customerRepository.delete(customer);
        if (user != null) {
            userRepository.delete(user);
        }
    }

    private CustomerDto mapToDto(Customer customer) {
        List<MeterDto> meterDtos = null;
        if (customer.getMeters() != null) {
            meterDtos = customer.getMeters().stream().map(m -> MeterDto.builder()
                    .id(m.getId())
                    .meterNumber(m.getMeterNumber())
                    .customerId(customer.getId())
                    .customerNumber(customer.getCustomerNumber())
                    .customerName(customer.getFullName())
                    .connectionType(m.getConnectionType())
                    .phaseType(m.getPhaseType())
                    .sanctionedLoadKw(m.getSanctionedLoadKw())
                    .status(m.getStatus())
                    .installationDate(m.getInstallationDate())
                    .initialReading(m.getInitialReading())
                    .currentReading(m.getCurrentReading())
                    .build()).collect(Collectors.toList());
        }

        return CustomerDto.builder()
                .id(customer.getId())
                .customerNumber(customer.getCustomerNumber())
                .userId(customer.getUser() != null ? customer.getUser().getId() : null)
                .fullName(customer.getFullName())
                .email(customer.getEmail())
                .phone(customer.getPhone())
                .address(customer.getAddress())
                .city(customer.getCity())
                .state(customer.getState())
                .pincode(customer.getPincode())
                .createdAt(customer.getCreatedAt())
                .meterCount(customer.getMeters() != null ? customer.getMeters().size() : 0)
                .meters(meterDtos)
                .build();
    }
}
