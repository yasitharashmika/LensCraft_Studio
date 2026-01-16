package com.example.lenscraft_studio_backend.controller;

import com.example.lenscraft_studio_backend.dto.LoginDTO;
import com.example.lenscraft_studio_backend.dto.UserDTO;
import com.example.lenscraft_studio_backend.dto.ResponseDTO;
import com.example.lenscraft_studio_backend.service.AuthService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:3000")
public class AuthController {

    @Autowired
    private AuthService authService;

    @PostMapping("/login")
    public ResponseEntity<ResponseDTO> login(@RequestBody LoginDTO loginDTO) {
        return authService.loginUser(loginDTO);
    }

    @PostMapping("/register")
    public ResponseEntity<ResponseDTO> register(@RequestBody UserDTO userDTO) {
        return authService.registerUser(userDTO);
    }

    @DeleteMapping("/delete/{id}")
    public ResponseEntity<ResponseDTO> delete(@PathVariable Long id) {
        return authService.deleteUser(id);
    }

    // ✅ NEW GET ALL USERS ENDPOINT
    @GetMapping("/all")
    public ResponseEntity<ResponseDTO> getAllUsers() {
        return authService.getAllUsers();
    }
}