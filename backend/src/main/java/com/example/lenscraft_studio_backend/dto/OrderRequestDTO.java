package com.example.lenscraft_studio_backend.dto;

import lombok.Data;
import java.time.LocalDate;
import java.util.List;

@Data
public class OrderRequestDTO {
    private String clientName;
    private String clientPhone;
    private String clientEmail;
    private String deliveryMethod;
    private Double totalAmount;

    // Event Details (Optional)
    private String eventDate;
    private String eventLocation;
    private String photographerName;

    private List<OrderItemDTO> items;
}