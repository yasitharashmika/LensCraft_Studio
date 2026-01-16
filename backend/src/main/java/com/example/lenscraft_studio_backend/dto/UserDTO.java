package com.example.lenscraft_studio_backend.dto;

import lombok.Data;

@Data
public class UserDTO {
    private String name;
    private String email;
    private String role;
    private String password;
}