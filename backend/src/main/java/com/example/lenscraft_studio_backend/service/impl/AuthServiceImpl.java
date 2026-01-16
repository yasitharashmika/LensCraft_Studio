package com.example.lenscraft_studio_backend.service.impl;

import com.example.lenscraft_studio_backend.dto.*;
import com.example.lenscraft_studio_backend.entity.User;
import com.example.lenscraft_studio_backend.repository.UserRepository;
import com.example.lenscraft_studio_backend.service.AuthService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class AuthServiceImpl implements AuthService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public ResponseEntity<ResponseDTO> loginUser(LoginDTO loginDTO) {
        try {
            Optional<User> userOptional = userRepository.findByEmail(loginDTO.getEmail());
            if (userOptional.isPresent()) {
                User user = userOptional.get();
                if (passwordEncoder.matches(loginDTO.getPassword(), user.getPassword())) {
                    String token = "dummy-jwt-token-for-" + user.getId();
                    LoginResponseDTO loginResponse = LoginResponseDTO.builder()
                            .token(token)
                            .id(user.getId())
                            .name(user.getName())
                            .email(user.getEmail())
                            .role(user.getRole().toString())
                            .build();
                    return new ResponseEntity<>(ResponseDTO.builder()
                            .data(loginResponse)
                            .message("Login successful")
                            .responseCode(HttpStatus.OK)
                            .build(), HttpStatus.OK);
                }
            }
            return new ResponseEntity<>(ResponseDTO.builder()
                    .message("Invalid email or password")
                    .responseCode(HttpStatus.UNAUTHORIZED)
                    .build(), HttpStatus.UNAUTHORIZED);
        } catch (Exception e) {
            return new ResponseEntity<>(ResponseDTO.builder()
                    .message("Error: " + e.getMessage())
                    .responseCode(HttpStatus.INTERNAL_SERVER_ERROR)
                    .build(), HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @Override
    public ResponseEntity<ResponseDTO> registerUser(UserDTO userDTO) {
        try {
            if (userRepository.existsByEmail(userDTO.getEmail())) {
                return new ResponseEntity<>(ResponseDTO.builder()
                        .message("Email already exists.")
                        .responseCode(HttpStatus.CONFLICT)
                        .build(), HttpStatus.CONFLICT);
            }
            User user = new User();
            user.setName(userDTO.getName());
            user.setEmail(userDTO.getEmail());
            try {
                user.setRole(User.Role.valueOf(userDTO.getRole().toUpperCase()));
            } catch (IllegalArgumentException e) {
                user.setRole(User.Role.PHOTOGRAPHER);
            }
            String rawPassword = (userDTO.getPassword() != null && !userDTO.getPassword().isEmpty())
                    ? userDTO.getPassword() : "Studio123";
            user.setPassword(passwordEncoder.encode(rawPassword));
            userRepository.save(user);

            return new ResponseEntity<>(ResponseDTO.builder()
                    .data(user)
                    .message("User registered successfully!")
                    .responseCode(HttpStatus.CREATED)
                    .build(), HttpStatus.CREATED);
        } catch (Exception e) {
            return new ResponseEntity<>(ResponseDTO.builder()
                    .message("Error: " + e.getMessage())
                    .responseCode(HttpStatus.INTERNAL_SERVER_ERROR)
                    .build(), HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @Override
    public ResponseEntity<ResponseDTO> deleteUser(Long id) {
        try {
            if (!userRepository.existsById(id)) {
                return new ResponseEntity<>(ResponseDTO.builder()
                        .message("User not found.")
                        .responseCode(HttpStatus.NOT_FOUND)
                        .build(), HttpStatus.NOT_FOUND);
            }
            userRepository.deleteById(id);
            return new ResponseEntity<>(ResponseDTO.builder()
                    .message("User deleted successfully.")
                    .responseCode(HttpStatus.OK)
                    .build(), HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(ResponseDTO.builder()
                    .message("Error: " + e.getMessage())
                    .responseCode(HttpStatus.INTERNAL_SERVER_ERROR)
                    .build(), HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    // ✅ NEW METHOD: Get All Users
    @Override
    public ResponseEntity<ResponseDTO> getAllUsers() {
        try {
            List<User> users = userRepository.findAll();
            return new ResponseEntity<>(ResponseDTO.builder()
                    .data(users)
                    .message("Users fetched successfully")
                    .responseCode(HttpStatus.OK)
                    .build(), HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(ResponseDTO.builder()
                    .message("Error fetching users: " + e.getMessage())
                    .responseCode(HttpStatus.INTERNAL_SERVER_ERROR)
                    .build(), HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
}