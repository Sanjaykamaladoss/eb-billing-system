package com.eb.billing.service.impl;

import com.eb.billing.dto.AuthRequest;
import com.eb.billing.dto.AuthResponse;
import com.eb.billing.dto.RegisterRequest;
import com.eb.billing.entity.Customer;
import com.eb.billing.entity.Meter;
import com.eb.billing.entity.User;
import com.eb.billing.enums.MeterStatus;
import com.eb.billing.enums.RoleName;
import com.eb.billing.exception.BadRequestException;
import com.eb.billing.exception.ResourceNotFoundException;
import com.eb.billing.repository.CustomerRepository;
import com.eb.billing.repository.MeterRepository;
import com.eb.billing.repository.UserRepository;
import com.eb.billing.security.JwtTokenProvider;
import com.eb.billing.service.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.Optional;
import java.util.concurrent.ThreadLocalRandom;

@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final AuthenticationManager authenticationManager;
    private final UserRepository userRepository;
    private final CustomerRepository customerRepository;
    private final MeterRepository meterRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider tokenProvider;

    @Override
    public AuthResponse login(AuthRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );

        SecurityContextHolder.getContext().setAuthentication(authentication);
        String jwt = tokenProvider.generateToken(authentication);

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", request.getEmail()));

        Long customerId = null;
        String customerNumber = null;

        if (user.getRole() == RoleName.ROLE_CUSTOMER) {
            Optional<Customer> customerOpt = customerRepository.findByUserId(user.getId());
            if (customerOpt.isPresent()) {
                customerId = customerOpt.get().getId();
                customerNumber = customerOpt.get().getCustomerNumber();
            }
        }

        return AuthResponse.builder()
                .token(jwt)
                .tokenType("Bearer")
                .userId(user.getId())
                .email(user.getEmail())
                .fullName(user.getFullName())
                .role(user.getRole())
                .customerId(customerId)
                .customerNumber(customerNumber)
                .build();
    }

    @Override
    @Transactional
    public AuthResponse registerCustomer(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new BadRequestException("Email address is already in use: " + request.getEmail());
        }

        // 1. Create User
        User user = User.builder()
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .fullName(request.getFullName())
                .phone(request.getPhone())
                .role(RoleName.ROLE_CUSTOMER)
                .active(true)
                .build();
        User savedUser = userRepository.save(user);

        // 2. Generate Customer Number
        String custNumber = "CUST-" + ThreadLocalRandom.current().nextInt(100000, 999999);
        while (customerRepository.existsByCustomerNumber(custNumber)) {
            custNumber = "CUST-" + ThreadLocalRandom.current().nextInt(100000, 999999);
        }

        // 3. Create Customer Profile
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

        // 4. Create Initial Meter if requested or generate default
        String meterNum = (request.getMeterNumber() != null && !request.getMeterNumber().trim().isEmpty())
                ? request.getMeterNumber().trim().toUpperCase()
                : "MTR-" + ThreadLocalRandom.current().nextInt(10000, 99999);

        if (!meterRepository.existsByMeterNumber(meterNum)) {
            Meter meter = Meter.builder()
                    .meterNumber(meterNum)
                    .customer(savedCustomer)
                    .connectionType(request.getConnectionType() != null ? request.getConnectionType() : com.eb.billing.enums.ConnectionType.DOMESTIC)
                    .phaseType(request.getPhaseType() != null ? request.getPhaseType() : com.eb.billing.enums.PhaseType.SINGLE_PHASE)
                    .sanctionedLoadKw(request.getSanctionedLoadKw() != null ? request.getSanctionedLoadKw() : 2.0)
                    .status(MeterStatus.ACTIVE)
                    .installationDate(LocalDate.now())
                    .initialReading(0.0)
                    .currentReading(0.0)
                    .build();
            meterRepository.save(meter);
        }

        // 5. Authenticate and return JWT
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );
        String jwt = tokenProvider.generateToken(authentication);

        return AuthResponse.builder()
                .token(jwt)
                .tokenType("Bearer")
                .userId(savedUser.getId())
                .email(savedUser.getEmail())
                .fullName(savedUser.getFullName())
                .role(RoleName.ROLE_CUSTOMER)
                .customerId(savedCustomer.getId())
                .customerNumber(savedCustomer.getCustomerNumber())
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public AuthResponse getCurrentUser(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", email));

        Long customerId = null;
        String customerNumber = null;

        if (user.getRole() == RoleName.ROLE_CUSTOMER) {
            Optional<Customer> customerOpt = customerRepository.findByUserId(user.getId());
            if (customerOpt.isPresent()) {
                customerId = customerOpt.get().getId();
                customerNumber = customerOpt.get().getCustomerNumber();
            }
        }

        return AuthResponse.builder()
                .userId(user.getId())
                .email(user.getEmail())
                .fullName(user.getFullName())
                .role(user.getRole())
                .customerId(customerId)
                .customerNumber(customerNumber)
                .build();
    }
}
