package com.anush.tracker.repository;

import com.anush.tracker.entity.WaterLog;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;

public interface WaterLogRepository extends JpaRepository<WaterLog, Long> {
    List<WaterLog> findByLogDateOrderByLoggedAtAsc(LocalDate date);

    List<WaterLog> findByLogDateBetween(LocalDate from, LocalDate to);
}
