package com.example.lenscraft_studio_backend.service;

import com.example.lenscraft_studio_backend.dto.LoginDTO;
import com.example.lenscraft_studio_backend.dto.ResponseDTO;
import com.example.lenscraft_studio_backend.dto.UserDTO;
import org.springframework.http.ResponseEntity;

public interface AuthService {
    ResponseEntity<ResponseDTO> loginUser(LoginDTO loginDTO);
    ResponseEntity<ResponseDTO> registerUser(UserDTO userDTO);
    ResponseEntity<ResponseDTO> deleteUser(Long id);
    ResponseEntity<ResponseDTO> getAllUsers(); // ✅ NEW METHOD
}