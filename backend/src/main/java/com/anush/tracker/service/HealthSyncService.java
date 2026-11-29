package com.anush.tracker.service;

import com.anush.tracker.dto.Dto.*;
import com.anush.tracker.entity.HealthDaily;
import com.anush.tracker.entity.Workout;
import com.anush.tracker.entity.WorkoutSource;
import com.anush.tracker.repository.HealthDailyRepository;
import com.anush.tracker.repository.WorkoutRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.*;
import java.time.format.DateTimeParseException;

/**
 * Receives Apple Health numbers from the iPhone Shortcut.
 *
 * The key property is IDEMPOTENCE: the Shortcut sends the day's running total, and we overwrite.
 * Sending the same request once or five times leaves the database in the same state, so
 * retries and multiple daily automations are always safe.
 */
@Service
public class HealthSyncService {

    private final HealthDailyRepository health;
    private final WorkoutRepository workouts;
    private final Clock clock;

    public HealthSyncService(HealthDailyRepository health, WorkoutRepository workouts, Clock clock) {
        this.health = health;
        this.workouts = workouts;
        this.clock = clock;
    }

    @Transactional
    public SyncResult sync(HealthSyncRequest r) {
        LocalDate date = r.date() != null ? r.date() : LocalDate.now(clock);
        HealthDaily row = health.findById(date).orElseGet(() -> new HealthDaily(date));

        // Only overwrite the fields that were sent, so a Shortcut that only sends steps
        // doesn't wipe calories sent by another one.
        if (r.steps() != null) row.setSteps(nonNegative(r.steps()));
        if (r.activeKcal() != null) row.setActiveKcal(nonNegative(r.activeKcal()));
        if (r.restingKcal() != null) row.setRestingKcal(nonNegative(r.restingKcal()));
        row.setSyncedAt(Instant.now(clock));
        health.save(row);

        int synced = 0;
        if (r.workouts() != null) {
            for (SyncWorkout sw : r.workouts()) {
                if (sw == null || sw.type() == null || sw.type().isBlank()) continue;
                upsertWorkout(sw, date);
                synced++;
            }
        }
        return new SyncResult(date, row.getSteps(), row.getActiveKcal(), row.getRestingKcal(), synced, row.getSyncedAt());
    }

    private void upsertWorkout(SyncWorkout sw, LocalDate fallbackDate) {
        Instant start = parseInstant(sw.start());
        String externalId = sw.id() != null && !sw.id().isBlank()
                ? sw.id().trim()
                : sw.type().trim() + "|" + (start != null ? start : fallbackDate + "|" + sw.durationMin());

        Workout w = workouts.findByExternalId(externalId).orElseGet(Workout::new);
        w.setExternalId(externalId);
        w.setSource(WorkoutSource.HEALTHKIT);
        w.setType(sw.type().trim());
        w.setDurationMin(sw.durationMin() != null ? nonNegative(sw.durationMin()) : 0);
        w.setKcal(sw.kcal() != null ? nonNegative(sw.kcal()) : 0);
        w.setStartedAt(start);
        w.setWorkDate(start != null ? LocalDate.ofInstant(start, clock.getZone()) : fallbackDate);
        workouts.save(w);
    }

    /** Accepts ISO 8601 with or without an offset. In the Shortcut, use Format Date → ISO 8601. */
    Instant parseInstant(String s) {
        if (s == null || s.isBlank()) return null;
        try { return OffsetDateTime.parse(s.trim()).toInstant(); } catch (DateTimeParseException ignored) {}
        try { return Instant.parse(s.trim()); } catch (DateTimeParseException ignored) {}
        try { return LocalDateTime.parse(s.trim()).atZone(clock.getZone()).toInstant(); } catch (DateTimeParseException ignored) {}
        return null;
    }

    private static int nonNegative(double v) {
        return (int) Math.max(0, Math.round(v));
    }
}
