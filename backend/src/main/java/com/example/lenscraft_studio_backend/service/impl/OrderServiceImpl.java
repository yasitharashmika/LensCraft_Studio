package com.example.lenscraft_studio_backend.service.impl;

import com.example.lenscraft_studio_backend.dto.*;
import com.example.lenscraft_studio_backend.entity.*;
import com.example.lenscraft_studio_backend.repository.OrderRepository;
import com.example.lenscraft_studio_backend.service.OrderService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Service
public class OrderServiceImpl implements OrderService {

    @Autowired
    private OrderRepository orderRepository;

    @Override
    public ResponseEntity<?> createOrder(OrderRequestDTO request) {
        try {
            Order order = new Order();
            order.setClientName(request.getClientName());
            order.setClientPhone(request.getClientPhone());
            order.setClientEmail(request.getClientEmail());
            order.setDeliveryMethod(request.getDeliveryMethod());
            order.setTotalAmount(request.getTotalAmount());
            order.setOrderDate(LocalDate.now());

            // Default Status
            order.setStatus("Pending");
            // Default Priority
            order.setPriority("Medium");

            if (request.getEventDate() != null && !request.getEventDate().isEmpty()) {
                order.setEventDate(LocalDate.parse(request.getEventDate()));
                order.setEventLocation(request.getEventLocation());
                order.setPhotographerName(request.getPhotographerName());
            }

            List<OrderItem> items = new ArrayList<>();
            if (request.getItems() != null) {
                for (OrderItemDTO itemDto : request.getItems()) {
                    OrderItem item = new OrderItem();
                    item.setServiceName(itemDto.getServiceName());
                    item.setCategory(itemDto.getCategory());
                    item.setPrice(itemDto.getPrice());
                    items.add(item);
                }
            }
            order.setItems(items);
            orderRepository.save(order);

            return ResponseEntity.ok(ResponseDTO.builder()
                    .message("Order placed successfully! Invoice #" + order.getId())
                    .responseCode(HttpStatus.CREATED)
                    .data(order)
                    .build());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(ResponseDTO.builder().message("Error: " + e.getMessage()).build());
        }
    }

    @Override
    public ResponseEntity<?> getAllOrders() {
        try {
            List<Order> orders = orderRepository.findAll();
            return ResponseEntity.ok(ResponseDTO.builder().data(orders).responseCode(HttpStatus.OK).build());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @Override
    public ResponseEntity<?> updateOrderStatus(Long orderId, String status) {
        try {
            Order order = orderRepository.findById(orderId).orElse(null);
            if (order == null) return ResponseEntity.status(HttpStatus.NOT_FOUND).build();

            if ("Cancelled".equalsIgnoreCase(order.getStatus())) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(ResponseDTO.builder().message("Cannot change status. Order is Cancelled.").build());
            }

            order.setStatus(status);
            orderRepository.save(order);

            return ResponseEntity.ok(ResponseDTO.builder().message("Status updated to " + status).responseCode(HttpStatus.OK).build());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @Override public ResponseEntity<?> checkAvailability(String date) {
        // Always return true here, specific filtering happens via getBookedPhotographers
        return ResponseEntity.ok(ResponseDTO.builder().data(true).responseCode(HttpStatus.OK).build());
    }

    @Override
    public ResponseEntity<?> getBookedPhotographers(String date) {
        try {
            if (date == null || date.isEmpty()) {
                return ResponseEntity.badRequest().body(ResponseDTO.builder().message("Date is required").build());
            }
            LocalDate eventDate = LocalDate.parse(date);
            List<String> bookedPhotographers = orderRepository.findBookedPhotographers(eventDate);
            return ResponseEntity.ok(ResponseDTO.builder()
                    .data(bookedPhotographers)
                    .message("Fetched booked photographers")
                    .responseCode(HttpStatus.OK)
                    .build());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ResponseDTO.builder().message("Error fetching bookings: " + e.getMessage()).build());
        }
    }

    // ✅ FIX: Use the new Case-Insensitive query
    @Override
    public ResponseEntity<?> getPhotographerSchedule(String name) {
        try {
            // Trim whitespace to avoid mismatch (e.g. "Name " vs "Name")
            String cleanName = (name != null) ? name.trim() : "";

            // Use the custom query that ignores case and sorts by date
            List<Order> schedule = orderRepository.findPhotographerSchedule(cleanName);

            return ResponseEntity.ok(ResponseDTO.builder()
                    .data(schedule)
                    .responseCode(HttpStatus.OK)
                    .build());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
}