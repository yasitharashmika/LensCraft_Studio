package com.example.lenscraft_studio_backend.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDate;
import java.time.LocalDateTime; // ✅ Added
import java.util.List;

@Entity
@Data
@Table(name = "orders")
public class Order {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String clientName;
    private String clientPhone;
    private String clientEmail;
    private Double totalAmount;
    private LocalDate orderDate;

    // Event Details
    private LocalDate eventDate;
    private String eventLocation;
    private String photographerName;

    private String deliveryMethod;
    private String status;
    private String priority;

    // ✅ NEW METADATA FIELDS
    private LocalDateTime uploadedAt;
    private Integer photoCount;
    private String driveFolderId;

    @OneToMany(cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<OrderItem> items;
}