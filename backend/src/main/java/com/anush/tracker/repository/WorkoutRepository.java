package com.anush.tracker.repository;

import com.anush.tracker.entity.Workout;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface WorkoutRepository extends JpaRepository<Workout, Long> {
    List<Workout> findByWorkDateOrderByStartedAtAsc(LocalDate date);

    List<Workout> findByWorkDateBetween(LocalDate from, LocalDate to);

    Optional<Workout> findByExternalId(String externalId);
}
