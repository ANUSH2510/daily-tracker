package com.anush.tracker.repository;

import com.anush.tracker.entity.FoodLog;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;

public interface FoodLogRepository extends JpaRepository<FoodLog, Long> {
    List<FoodLog> findByLogDateOrderByCreatedAtAsc(LocalDate date);

    List<FoodLog> findByLogDateBetween(LocalDate from, LocalDate to);

    boolean existsByFoodId(Long foodId);
}
