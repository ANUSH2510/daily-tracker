package com.anush.tracker.repository;

import com.anush.tracker.entity.StudySession;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface StudySessionRepository extends JpaRepository<StudySession, Long> {
    Optional<StudySession> findFirstByEndTimeIsNull();

    List<StudySession> findBySessionDateOrderByStartTimeAsc(LocalDate date);

    List<StudySession> findBySessionDateBetween(LocalDate from, LocalDate to);

    /** Recent distinct names, for one-tap "Mock Interview" chips. */
    @Query("select s.name from StudySession s group by s.name order by max(s.startTime) desc")
    List<String> recentNames();
}
