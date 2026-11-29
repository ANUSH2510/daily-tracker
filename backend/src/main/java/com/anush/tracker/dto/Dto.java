package com.anush.tracker.dto;

import com.anush.tracker.entity.*;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

/**
 * Request/response shapes for the REST API, as Java records (immutable, no boilerplate).
 * Entities never leave the service layer: the API shape can change without touching the database,
 * and Jackson never accidentally serialises a lazy relation.
 */
public final class Dto {
    private Dto() {}

    // ---------- Profile ----------
    public record ProfileDto(
            @NotBlank String name,
            @Positive double weightKg,
            @Positive double heightCm,
            @Min(10) @Max(100) int age,
            @NotNull Sex sex,
            @Positive int stepGoal,
            @Positive int stepStretchGoal,
            @Positive int waterGoalMl,
            @Positive int calorieGoal,
            @Positive int activeKcalGoal,
            @Positive int studyGoalMin,
            @PositiveOrZero int monthlyBudget,
            Integer bmr) {}

    // ---------- Money ----------
    public record TxnRequest(
            @NotNull TxnType type,
            @NotNull @Positive @Digits(integer = 10, fraction = 2) BigDecimal amount,
            @NotBlank @Size(max = 40) String category,
            @Size(max = 200) String note,
            LocalDate date) {}

    public record TxnResponse(Long id, TxnType type, BigDecimal amount, String category, String note, LocalDate date) {}

    public record CategoryTotal(String category, BigDecimal total) {}

    public record MonthSummary(String month, BigDecimal income, BigDecimal expense, BigDecimal net,
                               int budget, List<CategoryTotal> byCategory, List<TxnResponse> transactions) {}

    // ---------- Food ----------
    public record FoodRequest(
            @NotBlank @Size(max = 60) String name,
            @PositiveOrZero double kcalPer100g,
            @PositiveOrZero double proteinPer100g,
            @PositiveOrZero double carbsPer100g,
            @PositiveOrZero double fatPer100g,
            @Size(max = 20) String servingName,
            @Positive Double servingGrams) {}

    public record FoodResponse(Long id, String name, double kcalPer100g, double proteinPer100g,
                               double carbsPer100g, double fatPer100g, String servingName, Double servingGrams) {}

    public record FoodLogRequest(@NotNull Long foodId, @Positive @Max(5000) double grams,
                                 @NotNull MealType meal, LocalDate date) {}

    public record Nutrients(double kcal, double protein, double carbs, double fat) {
        public static final Nutrients ZERO = new Nutrients(0, 0, 0, 0);

        public Nutrients plus(Nutrients o) {
            return new Nutrients(kcal + o.kcal, protein + o.protein, carbs + o.carbs, fat + o.fat);
        }

        public Nutrients rounded() {
            return new Nutrients(Math.round(kcal), r1(protein), r1(carbs), r1(fat));
        }

        private static double r1(double v) { return Math.round(v * 10) / 10.0; }
    }

    public record FoodLogResponse(Long id, Long foodId, String foodName, double grams, MealType meal,
                                  LocalDate date, Nutrients nutrients) {}

    public record MealGroup(MealType meal, List<FoodLogResponse> items, Nutrients totals) {}

    public record FoodDay(LocalDate date, List<MealGroup> meals, Nutrients totals, int calorieGoal) {}

    // ---------- Water ----------
    public record WaterRequest(@Positive @Max(3000) int ml, LocalDate date) {}

    public record WaterResponse(Long id, int ml, Instant loggedAt) {}

    public record WaterDay(LocalDate date, int totalMl, int goalMl, List<WaterResponse> logs) {}

    // ---------- Workouts ----------
    public record WorkoutRequest(@NotBlank @Size(max = 40) String type,
                                 @Positive @Max(600) int durationMin,
                                 @PositiveOrZero Integer kcal,
                                 LocalDate date) {}

    public record WorkoutResponse(Long id, String type, int durationMin, int kcal, WorkoutSource source,
                                  Instant startedAt, LocalDate date) {}

    public record WorkoutType(String name, double met) {}

    // ---------- Study ----------
    public record StudyStartRequest(@NotBlank @Size(max = 60) String name) {}

    public record StudyStopRequest(@Size(max = 500) String notes) {}

    public record StudyResponse(Long id, String name, Instant startTime, Instant endTime, long elapsedSeconds,
                                boolean active, boolean paused, String notes, LocalDate date) {}

    public record StudyDay(LocalDate date, long totalSeconds, int goalMin, StudyResponse active,
                           List<StudyResponse> sessions) {}

    // ---------- Health sync (from the iPhone Shortcut) ----------
    /** Numbers are Double because Shortcuts sends decimals (and sometimes numbers as text, which Jackson coerces). */
    public record HealthSyncRequest(LocalDate date, Double steps, Double activeKcal, Double restingKcal,
                                    List<SyncWorkout> workouts) {}

    public record SyncWorkout(String id, String type, Double durationMin, Double kcal, String start) {}

    public record SyncResult(LocalDate date, int steps, int activeKcal, Integer restingKcal,
                             int workoutsSynced, Instant syncedAt) {}

    // ---------- Dashboard ----------
    public record Dashboard(
            LocalDate date,
            String name,
            // steps
            int steps, int stepGoal, int stepStretchGoal, Instant lastSyncedAt,
            // energy
            int restingKcal, boolean restingFromHealth, int activeKcal, int activeKcalGoal,
            int manualWorkoutKcal, int burnedKcal, int eatenKcal, int balanceKcal, int calorieGoal,
            Nutrients nutrients,
            // water
            int waterMl, int waterGoalMl,
            // study
            long studySeconds, int studyGoalMin, StudyResponse activeSession,
            // money
            BigDecimal spentToday, BigDecimal spentMonth, int monthlyBudget, List<TxnResponse> todayTransactions,
            // food + workouts
            List<MealGroup> meals, List<WorkoutResponse> workouts) {}

    // ---------- Weekly stats ----------
    public record DayStats(LocalDate date, int steps, int eatenKcal, int burnedKcal, int waterMl,
                           int studyMin, BigDecimal spent, int workoutMin) {}

    public record Streaks(int steps, int water, int study) {}

    public record WeeklyStats(LocalDate from, LocalDate to, List<DayStats> days,
                              int avgSteps, int avgEaten, int avgBurned, int totalStudyMin, BigDecimal totalSpent,
                              Streaks streaks, int stepGoal, int waterGoalMl, int studyGoalMin) {}

    public record ApiError(String error) {}
}
