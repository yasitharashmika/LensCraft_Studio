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

    // ✅ FIX 1: Find booked photographers (ignoring cancelled ones)
    @Query("SELECT o.photographerName FROM Order o WHERE o.eventDate = :date AND o.photographerName IS NOT NULL AND o.status <> 'Cancelled'")
    List<String> findBookedPhotographers(@Param("date") LocalDate date);

    // ✅ FIX 2: ROBUST SCHEDULE SEARCH
    // Uses LOWER() to make the name match case-insensitive (e.g., "Yasith" finds "yasith")
    // Also orders by Date so the schedule is organized.
    @Query("SELECT o FROM Order o WHERE LOWER(o.photographerName) = LOWER(:name) AND o.status <> 'Cancelled' ORDER BY o.eventDate ASC")
    List<Order> findPhotographerSchedule(@Param("name") String name);

    // Keep standard method for backup if needed
    List<Order> findByPhotographerName(String photographerName);
}