package com.anush.tracker.repository;

import com.anush.tracker.entity.HealthDaily;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;

public interface HealthDailyRepository extends JpaRepository<HealthDaily, LocalDate> {
    List<HealthDaily> findByDateBetween(LocalDate from, LocalDate to);
}
