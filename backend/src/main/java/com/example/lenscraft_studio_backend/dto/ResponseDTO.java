package com.example.lenscraft_studio_backend.dto;

import lombok.Builder;
import lombok.Data;
import org.springframework.http.HttpStatus;

@Data
@Builder
public class ResponseDTO {
    private Object data;
    private String message;
    private HttpStatus responseCode;
}