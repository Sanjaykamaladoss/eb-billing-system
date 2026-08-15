package com.eb.billing.service;

import com.eb.billing.dto.AuthRequest;
import com.eb.billing.dto.AuthResponse;
import com.eb.billing.dto.RegisterRequest;

public interface AuthService {
    AuthResponse login(AuthRequest request);
    AuthResponse registerCustomer(RegisterRequest request);
    AuthResponse getCurrentUser(String email);
}
