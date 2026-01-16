package com.example.lenscraft_studio_backend.service;

import com.example.lenscraft_studio_backend.dto.OrderRequestDTO;
import org.springframework.http.ResponseEntity;

public interface OrderService {
    ResponseEntity<?> createOrder(OrderRequestDTO orderRequest);
    ResponseEntity<?> checkAvailability(String date);
    ResponseEntity<?> getBookedPhotographers(String date);
    ResponseEntity<?> getAllOrders();

    // ✅ Get Schedule for Photographer
    ResponseEntity<?> getPhotographerSchedule(String photographerName);

    // ✅ Update Order Status
    ResponseEntity<?> updateOrderStatus(Long orderId, String status);
}