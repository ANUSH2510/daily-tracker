package com.anush.tracker.entity;

import jakarta.persistence.*;

import java.time.Instant;
import java.time.LocalDate;

@Entity
@Table(name = "workouts", indexes = @Index(name = "idx_workout_date", columnList = "workDate"))
public class Workout {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String type;

    private int durationMin;
    private int kcal;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private WorkoutSource source;

    /** Set for synced workouts so the same Apple workout is stored once, however often it syncs. */
    @Column(unique = true)
    private String externalId;

    private Instant startedAt;

    @Column(nullable = false)
    private LocalDate workDate;

    public Long getId() { return id; }
    public String getType() { return type; }
    public void setType(String type) { this.type = type; }
    public int getDurationMin() { return durationMin; }
    public void setDurationMin(int durationMin) { this.durationMin = durationMin; }
    public int getKcal() { return kcal; }
    public void setKcal(int kcal) { this.kcal = kcal; }
    public WorkoutSource getSource() { return source; }
    public void setSource(WorkoutSource source) { this.source = source; }
    public String getExternalId() { return externalId; }
    public void setExternalId(String externalId) { this.externalId = externalId; }
    public Instant getStartedAt() { return startedAt; }
    public void setStartedAt(Instant startedAt) { this.startedAt = startedAt; }
    public LocalDate getWorkDate() { return workDate; }
    public void setWorkDate(LocalDate workDate) { this.workDate = workDate; }
}
