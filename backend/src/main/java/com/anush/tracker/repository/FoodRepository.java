package com.anush.tracker.repository;

import com.anush.tracker.entity.Food;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface FoodRepository extends JpaRepository<Food, Long> {
    List<Food> findByNameContainingIgnoreCaseOrderByNameAsc(String q);

    List<Food> findAllByOrderByNameAsc();

    boolean existsByNameIgnoreCase(String name);
}
