package com.example.lenscraft_studio_backend.dto;
import lombok.Data;

@Data
public class OrderItemDTO {
    private String serviceName;
    private String category;
    private Double price;
}