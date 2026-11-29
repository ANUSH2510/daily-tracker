package com.anush.tracker.service;

import com.anush.tracker.dto.Dto.DayStats;

import java.time.LocalDate;
import java.util.Map;
import java.util.function.Predicate;

/** Lets tests in other packages reach the package-private streak logic. */
public final class DashboardServiceTestAccess {
    private DashboardServiceTestAccess() {}

    public static int streak(Map<LocalDate, DayStats> d, LocalDate today, Predicate<DayStats> met) {
        return DashboardService.streak(d, today, met);
    }
}
