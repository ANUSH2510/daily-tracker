package com.anush.tracker.service;

import com.anush.tracker.dto.Dto.*;
import com.anush.tracker.entity.StudySession;
import com.anush.tracker.repository.StudySessionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

@Service
public class StudyService {

    private final StudySessionRepository repo;
    private final ProfileService profiles;
    private final Clock clock;

    public StudyService(StudySessionRepository repo, ProfileService profiles, Clock clock) {
        this.repo = repo;
        this.profiles = profiles;
        this.clock = clock;
    }

    /** Only one session can run at a time; starting a second one is a 409 Conflict. */
    @Transactional
    public StudyResponse start(StudyStartRequest r) {
        repo.findFirstByEndTimeIsNull().ifPresent(s -> {
            throw new IllegalStateException("'" + s.getName() + "' is still running. Finish it first.");
        });
        StudySession s = new StudySession();
        s.setName(r.name().trim());
        s.setStartTime(Instant.now(clock));
        s.setSessionDate(LocalDate.now(clock));
        return toDto(repo.save(s));
    }

    @Transactional
    public StudyResponse pause(Long id) {
        StudySession s = active(id);
        if (s.getPausedAt() == null) s.setPausedAt(Instant.now(clock));
        return toDto(s);
    }

    @Transactional
    public StudyResponse resume(Long id) {
        StudySession s = active(id);
        if (s.getPausedAt() != null) {
            s.setPausedSeconds(s.getPausedSeconds() + Duration.between(s.getPausedAt(), Instant.now(clock)).getSeconds());
            s.setPausedAt(null);
        }
        return toDto(s);
    }

    @Transactional
    public StudyResponse stop(Long id, StudyStopRequest r) {
        StudySession s = active(id);
        Instant now = Instant.now(clock);
        if (s.getPausedAt() != null) {
            // Ending while paused: the pause counts as paused time, and the session ends when it was paused.
            s.setPausedSeconds(s.getPausedSeconds() + Duration.between(s.getPausedAt(), now).getSeconds());
            s.setPausedAt(null);
        }
        s.setEndTime(now);
        if (r != null && r.notes() != null && !r.notes().isBlank()) s.setNotes(r.notes().trim());
        return toDto(s);
    }

    @Transactional
    public void delete(Long id) {
        if (!repo.existsById(id)) throw new NotFoundException("Study session", id);
        repo.deleteById(id);
    }

    public StudyResponse current() {
        return repo.findFirstByEndTimeIsNull().map(this::toDto).orElse(null);
    }

    public StudyDay day(LocalDate date) {
        List<StudySession> list = repo.findBySessionDateOrderByStartTimeAsc(date);
        Instant now = Instant.now(clock);
        long total = list.stream().mapToLong(s -> s.elapsedSeconds(now)).sum();
        return new StudyDay(date, total, profiles.get().getStudyGoalMin(), current(),
                list.stream().map(this::toDto).toList());
    }

    public List<String> recentNames() {
        return repo.recentNames().stream().limit(8).toList();
    }

    private StudySession active(Long id) {
        StudySession s = repo.findById(id).orElseThrow(() -> new NotFoundException("Study session", id));
        if (!s.isActive()) throw new IllegalStateException("This session has already finished");
        return s;
    }

    StudyResponse toDto(StudySession s) {
        return new StudyResponse(s.getId(), s.getName(), s.getStartTime(), s.getEndTime(),
                s.elapsedSeconds(Instant.now(clock)), s.isActive(), s.isPaused(), s.getNotes(), s.getSessionDate());
    }
}
