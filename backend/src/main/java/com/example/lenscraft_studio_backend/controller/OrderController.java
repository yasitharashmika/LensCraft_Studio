package com.example.lenscraft_studio_backend.controller;

import com.example.lenscraft_studio_backend.dto.OrderRequestDTO;
import com.example.lenscraft_studio_backend.dto.ResponseDTO; // Ensure this DTO exists
import com.example.lenscraft_studio_backend.service.OrderService;
import com.example.lenscraft_studio_backend.service.impl.GoogleDriveService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;

@RestController
@RequestMapping("/api/orders")
@CrossOrigin(origins = "http://localhost:3000")
public class OrderController {

    @Autowired
    private OrderService orderService;

    @Autowired
    private GoogleDriveService googleDriveService;

    // ✅ CONFIG: Change this to a folder on your actual computer
    private final String LOCAL_STORAGE_PATH = "C:/LensCraft_Uploads/";

    // 1. Create Order
    @PostMapping("/create")
    public ResponseEntity<?> createOrder(@RequestBody OrderRequestDTO request) {
        return orderService.createOrder(request);
    }

    // 2. Get All Orders
    @GetMapping("/all")
    public ResponseEntity<?> getAllOrders() {
        return orderService.getAllOrders();
    }

    // 3. Update Order Status
    @PutMapping("/{id}/status")
    public ResponseEntity<?> updateOrderStatus(@PathVariable Long id, @RequestParam String status) {
        return orderService.updateOrderStatus(id, status);
    }

    // 4. Upload File (Local + Drive)
    @PostMapping("/{id}/upload")
    public ResponseEntity<?> uploadOrderFile(@PathVariable Long id, @RequestParam("file") MultipartFile file) {
        try {
            // A. Create Local Directory if not exists
            Path uploadPath = Paths.get(LOCAL_STORAGE_PATH + "Order_" + id);
            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }

            // B. Save to Local Storage
            Path filePath = uploadPath.resolve(file.getOriginalFilename());
            Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);

            // C. Upload to Google Drive (Creates a folder "Order_123_Edited")
            String folderName = "Order_" + id + "_Edited";
            String driveFileId = googleDriveService.uploadFileToDrive(file, folderName);

            // D. Auto-update Status to "Uploaded"
            orderService.updateOrderStatus(id, "Uploaded");

            return ResponseEntity.ok(ResponseDTO.builder()
                    .message("File uploaded to Local & Drive. Drive ID: " + driveFileId)
                    .responseCode(HttpStatus.OK)
                    .build());

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ResponseDTO.builder().message("Upload failed: " + e.getMessage()).build());
        }
    }
}