package com.eb.billing.service;

import com.eb.billing.dto.ComplaintCreateRequest;
import com.eb.billing.dto.ComplaintDto;
import com.eb.billing.dto.ComplaintUpdateRequest;

import java.util.List;

public interface ComplaintService {
    List<ComplaintDto> getAllComplaints();
    List<ComplaintDto> getComplaintsByCustomerId(Long customerId);
    ComplaintDto getComplaintById(Long id);
    ComplaintDto createComplaint(Long customerId, ComplaintCreateRequest request);
    ComplaintDto updateComplaint(Long id, ComplaintUpdateRequest request);
}
