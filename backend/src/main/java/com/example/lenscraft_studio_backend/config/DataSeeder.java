package com.example.lenscraft_studio_backend.config;

import com.example.lenscraft_studio_backend.entity.User;
import com.example.lenscraft_studio_backend.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class DataSeeder {

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    CommandLineRunner initDatabase(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        return args -> {
            // Check if your specific Admin exists
            if (!userRepository.existsByEmail("lenscraftstudio001@gmail.com")) {
                User admin = new User();
                admin.setName("Super Admin");
                admin.setEmail("lenscraftstudio001@gmail.com");
                admin.setPassword(passwordEncoder.encode("admin123")); // Password: admin123
                admin.setRole(User.Role.ADMIN);

                userRepository.save(admin);
                System.out.println("✅ LensCraft Admin Created: lenscraftstudio001@gmail.com");
            }
        };
    }
}