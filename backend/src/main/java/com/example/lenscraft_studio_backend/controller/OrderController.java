package com.example.lenscraft_studio_backend.controller;

import com.example.lenscraft_studio_backend.dto.OrderRequestDTO;
import com.example.lenscraft_studio_backend.dto.ResponseDTO;
import com.example.lenscraft_studio_backend.entity.Order;
import com.example.lenscraft_studio_backend.repository.OrderRepository;
import com.example.lenscraft_studio_backend.service.OrderService;
import com.example.lenscraft_studio_backend.service.impl.GoogleDriveService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.nio.file.*;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Stream;

@RestController
@RequestMapping("/api/orders")
@CrossOrigin(origins = "http://localhost:3000")
public class OrderController {

    @Autowired private OrderService orderService;
    @Autowired private GoogleDriveService googleDriveService;
    @Autowired private OrderRepository orderRepository;

    private final String LOCAL_STORAGE_PATH = "D:/Wayamba University/LensCraft_Studio/Edit Images/";

    @PostMapping("/create")
    public ResponseEntity<?> createOrder(@RequestBody OrderRequestDTO request) {
        return orderService.createOrder(request);
    }

    @GetMapping("/all")
    public ResponseEntity<?> getAllOrders() {
        return orderService.getAllOrders();
    }

    // ✅ Endpoint to check availability (Get list of booked photographers)
    @GetMapping("/booked-photographers")
    public ResponseEntity<?> getBookedPhotographers(@RequestParam String date) {
        return orderService.getBookedPhotographers(date);
    }

    // ✅ Endpoint to get schedule for a specific photographer
    @GetMapping("/schedule")
    public ResponseEntity<?> getPhotographerSchedule(@RequestParam String photographerName) {
        return orderService.getPhotographerSchedule(photographerName);
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<?> updateOrderStatus(@PathVariable Long id, @RequestParam String status) {
        return orderService.updateOrderStatus(id, status);
    }

    @PostMapping("/{id}/upload")
    public synchronized ResponseEntity<?> uploadOrderFiles(@PathVariable Long id, @RequestParam("files") List<MultipartFile> files) {
        try {
            String folderName = String.valueOf(id);
            Path localFolderPath = Paths.get(LOCAL_STORAGE_PATH + folderName);

            if (!Files.exists(localFolderPath)) {
                Files.createDirectories(localFolderPath);
            }

            int successCount = 0;
            int fileIndex = 1;
            try (Stream<Path> filesStream = Files.list(localFolderPath)) {
                fileIndex = (int) filesStream.count() + 1;
            } catch (Exception e) {
                fileIndex = 1;
            }

            for (MultipartFile file : files) {
                String originalName = file.getOriginalFilename();
                String extension = "";
                if (originalName != null && originalName.contains(".")) {
                    extension = originalName.substring(originalName.lastIndexOf("."));
                }

                String newFileName;
                Path filePath;
                do {
                    newFileName = id + "_" + fileIndex + extension;
                    filePath = localFolderPath.resolve(newFileName);
                    if (Files.exists(filePath)) {
                        fileIndex++;
                    }
                } while (Files.exists(filePath));

                Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);
                googleDriveService.uploadFileToDrive(file, folderName, newFileName);

                successCount++;
                fileIndex++;
            }

            Order order = orderRepository.findById(id).orElse(null);
            if (order != null) {
                order.setStatus("Uploaded");
                order.setUploadedAt(LocalDateTime.now());
                int currentCount = (order.getPhotoCount() == null) ? 0 : order.getPhotoCount();
                order.setPhotoCount(currentCount + successCount);
                String driveId = googleDriveService.getOrCreateFolder(folderName);
                order.setDriveFolderId(driveId);
                orderRepository.save(order);
            }

            return ResponseEntity.ok(ResponseDTO.builder()
                    .message("Uploaded " + successCount + " files successfully.")
                    .responseCode(HttpStatus.OK).build());

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ResponseDTO.builder().message("Error: " + e.getMessage()).build());
        }
    }
}