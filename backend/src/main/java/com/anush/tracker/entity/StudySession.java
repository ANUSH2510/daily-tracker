package com.anush.tracker.entity;

import jakarta.persistence.*;

import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;

/**
 * The timer is stored as timestamps, not as a counter. The server never "ticks":
 *   elapsed = (endTime or now) − startTime − pausedSeconds − (current pause, if paused)
 * So the timer survives closing the app, refreshing, or switching phones.
 * A session with endTime == null is the running (or paused) one.
 */
@Entity
@Table(name = "study_sessions", indexes = @Index(name = "idx_study_date", columnList = "sessionDate"))
public class StudySession {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private Instant startTime;

    private Instant endTime;

    /** Total seconds spent in finished pauses. */
    private long pausedSeconds;

    /** Set while paused; cleared on resume. */
    private Instant pausedAt;

    private String notes;

    @Column(nullable = false)
    private LocalDate sessionDate;

    public long elapsedSeconds(Instant now) {
        Instant end = endTime != null ? endTime : (pausedAt != null ? pausedAt : now);
        long total = Duration.between(startTime, end).getSeconds() - pausedSeconds;
        return Math.max(0, total);
    }

    public boolean isActive() { return endTime == null; }
    public boolean isPaused() { return endTime == null && pausedAt != null; }

    public Long getId() { return id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public Instant getStartTime() { return startTime; }
    public void setStartTime(Instant startTime) { this.startTime = startTime; }
    public Instant getEndTime() { return endTime; }
    public void setEndTime(Instant endTime) { this.endTime = endTime; }
    public long getPausedSeconds() { return pausedSeconds; }
    public void setPausedSeconds(long pausedSeconds) { this.pausedSeconds = pausedSeconds; }
    public Instant getPausedAt() { return pausedAt; }
    public void setPausedAt(Instant pausedAt) { this.pausedAt = pausedAt; }
    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
    public LocalDate getSessionDate() { return sessionDate; }
    public void setSessionDate(LocalDate sessionDate) { this.sessionDate = sessionDate; }
}
