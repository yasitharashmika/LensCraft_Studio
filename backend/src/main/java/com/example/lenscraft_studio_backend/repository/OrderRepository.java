package com.example.lenscraft_studio_backend.repository;

import com.example.lenscraft_studio_backend.entity.Order;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface OrderRepository extends JpaRepository<Order, Long> {

    long countByEventDate(LocalDate date);

    @Query("SELECT o.photographerName FROM Order o WHERE o.eventDate = :date AND o.photographerName IS NOT NULL")
    List<String> findBookedPhotographers(@Param("date") LocalDate date);

    // ✅ NEW: Find orders assigned to a specific photographer
    List<Order> findByPhotographerName(String photographerName);
}