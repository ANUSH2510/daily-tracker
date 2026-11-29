package com.anush.tracker.entity;

import jakarta.persistence.*;

import java.time.Instant;
import java.time.LocalDate;

/**
 * One row per day, keyed by the date itself. The iPhone Shortcut sends the day's running totals
 * several times a day; each sync overwrites the row (upsert), so it never double-counts.
 */
@Entity
@Table(name = "health_daily")
public class HealthDaily {

    @Id
    @Column(name = "day_date") // "date" is a keyword in some databases
    private LocalDate date;

    private int steps;
    private int activeKcal;
    /** Apple's "Resting Energy". Null when not sent; the BMR formula is used instead. */
    private Integer restingKcal;
    private Instant syncedAt;

    public HealthDaily() {}

    public HealthDaily(LocalDate date) { this.date = date; }

    public LocalDate getDate() { return date; }
    public int getSteps() { return steps; }
    public void setSteps(int steps) { this.steps = steps; }
    public int getActiveKcal() { return activeKcal; }
    public void setActiveKcal(int activeKcal) { this.activeKcal = activeKcal; }
    public Integer getRestingKcal() { return restingKcal; }
    public void setRestingKcal(Integer restingKcal) { this.restingKcal = restingKcal; }
    public Instant getSyncedAt() { return syncedAt; }
    public void setSyncedAt(Instant syncedAt) { this.syncedAt = syncedAt; }
}
