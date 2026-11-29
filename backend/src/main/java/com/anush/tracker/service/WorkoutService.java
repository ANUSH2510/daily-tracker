package com.anush.tracker.service;

import com.anush.tracker.dto.Dto.*;
import com.anush.tracker.entity.Workout;
import com.anush.tracker.entity.WorkoutSource;
import com.anush.tracker.repository.WorkoutRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

@Service
public class WorkoutService {

    /**
     * MET = how many times more energy than sitting still. Approximate values from the
     * Compendium of Physical Activities. calories ≈ MET × weight(kg) × hours.
     */
    public static final List<WorkoutType> TYPES = List.of(
            new WorkoutType("Walking", 3.5),
            new WorkoutType("Brisk walking", 4.3),
            new WorkoutType("Running", 9.8),
            new WorkoutType("Cycling", 7.5),
            new WorkoutType("Strength training", 5.0),
            new WorkoutType("HIIT", 8.0),
            new WorkoutType("Yoga", 2.5),
            new WorkoutType("Skipping rope", 11.0),
            new WorkoutType("Swimming", 7.0),
            new WorkoutType("Football", 7.0),
            new WorkoutType("Cricket", 5.0),
            new WorkoutType("Badminton", 5.5),
            new WorkoutType("Other", 4.0));

    private final WorkoutRepository repo;
    private final ProfileService profiles;
    private final Clock clock;

    public WorkoutService(WorkoutRepository repo, ProfileService profiles, Clock clock) {
        this.repo = repo;
        this.profiles = profiles;
        this.clock = clock;
    }

    public static double metFor(String type) {
        return TYPES.stream().filter(t -> t.name().equalsIgnoreCase(type)).mapToDouble(WorkoutType::met)
                .findFirst().orElse(4.0);
    }

    public int estimateKcal(String type, int durationMin) {
        return (int) Math.round(metFor(type) * profiles.get().getWeightKg() * durationMin / 60.0);
    }

    /** A workout you type in. If you don't give calories, they're estimated with the MET formula. */
    @Transactional
    public WorkoutResponse createManual(WorkoutRequest r) {
        Workout w = new Workout();
        w.setType(r.type().trim());
        w.setDurationMin(r.durationMin());
        w.setKcal(r.kcal() != null ? r.kcal() : estimateKcal(r.type(), r.durationMin()));
        w.setSource(WorkoutSource.MANUAL);
        w.setWorkDate(r.date() != null ? r.date() : LocalDate.now(clock));
        w.setStartedAt(Instant.now(clock));
        return toDto(repo.save(w));
    }

    @Transactional
    public void delete(Long id) {
        if (!repo.existsById(id)) throw new NotFoundException("Workout", id);
        repo.deleteById(id);
    }

    public List<WorkoutResponse> day(LocalDate date) {
        return repo.findByWorkDateOrderByStartedAtAsc(date).stream().map(this::toDto).toList();
    }

    WorkoutResponse toDto(Workout w) {
        return new WorkoutResponse(w.getId(), w.getType(), w.getDurationMin(), w.getKcal(), w.getSource(),
                w.getStartedAt(), w.getWorkDate());
    }
}
