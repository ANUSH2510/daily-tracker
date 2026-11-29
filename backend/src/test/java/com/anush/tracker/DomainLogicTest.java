package com.anush.tracker;

import com.anush.tracker.dto.Dto.DayStats;
import com.anush.tracker.entity.*;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertEquals;

/** Plain unit tests: no Spring, no database, run in milliseconds. */
class DomainLogicTest {

    @Test
    void bmrUsesMifflinStJeor() {
        UserProfile p = new UserProfile();
        p.setWeightKg(65);
        p.setHeightCm(172);
        p.setAge(20);
        p.setSex(Sex.MALE);
        // 10*65 + 6.25*172 - 5*20 + 5 = 650 + 1075 - 100 + 5
        assertEquals(1630, p.bmr());
    }

    @Test
    void foodLogScalesPer100g() {
        FoodLog l = new FoodLog();
        l.setGrams(150);
        assertEquals(195.0, l.scale(130), 1e-9); // 150 g of rice at 130 kcal/100 g
    }

    @Test
    void studyElapsedSubtractsPauses() {
        StudySession s = new StudySession();
        Instant start = Instant.parse("2026-11-29T04:30:00Z");
        s.setStartTime(start);
        s.setPausedSeconds(300);                                // 5 min of earlier pauses
        Instant now = start.plusSeconds(3600);                 // 1 hour later
        assertEquals(3300, s.elapsedSeconds(now));

        s.setPausedAt(start.plusSeconds(3000));                 // paused at 50 min
        assertEquals(2700, s.elapsedSeconds(now));              // frozen while paused
    }

    @Test
    void streakIgnoresUnfinishedToday() {
        LocalDate today = LocalDate.of(2026, 11, 29);
        Map<LocalDate, DayStats> d = new LinkedHashMap<>();
        int[] steps = {4000, 12000, 11000, 10500, 3000}; // 4 days ago … today
        for (int i = 0; i < steps.length; i++) {
            LocalDate day = today.minusDays(steps.length - 1 - i);
            d.put(day, new DayStats(day, steps[i], 0, 0, 0, 0, BigDecimal.ZERO, 0));
        }
        int streak = com.anush.tracker.service.DashboardServiceTestAccess.streak(d, today, s -> s.steps() >= 10000);
        assertEquals(3, streak);
    }
}
