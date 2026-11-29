package com.anush.tracker.entity;

import jakarta.persistence.*;

import java.time.Instant;
import java.time.LocalDate;

@Entity
@Table(name = "water_logs", indexes = @Index(name = "idx_water_date", columnList = "logDate"))
public class WaterLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private int ml;

    @Column(nullable = false)
    private LocalDate logDate;

    private Instant loggedAt = Instant.now();

    public Long getId() { return id; }
    public int getMl() { return ml; }
    public void setMl(int ml) { this.ml = ml; }
    public LocalDate getLogDate() { return logDate; }
    public void setLogDate(LocalDate logDate) { this.logDate = logDate; }
    public Instant getLoggedAt() { return loggedAt; }
}
