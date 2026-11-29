package com.anush.tracker.web;

import com.anush.tracker.dto.Dto.*;
import com.anush.tracker.service.*;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.time.Clock;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;
import java.util.Map;

/**
 * All REST endpoints under /api. Grouped by section; each method is a thin pass-through to a service,
 * so business rules live in one place and are easy to test.
 * Every "date" parameter is optional and defaults to today (in your time zone).
 */
@RestController
@RequestMapping("/api")
public class TrackerController {

    private final ProfileService profiles;
    private final TransactionService txns;
    private final FoodService food;
    private final WaterService water;
    private final WorkoutService workouts;
    private final StudyService study;
    private final HealthSyncService sync;
    private final DashboardService dashboard;
    private final Clock clock;

    public TrackerController(ProfileService profiles, TransactionService txns, FoodService food, WaterService water,
                             WorkoutService workouts, StudyService study, HealthSyncService sync,
                             DashboardService dashboard, Clock clock) {
        this.profiles = profiles;
        this.txns = txns;
        this.food = food;
        this.water = water;
        this.workouts = workouts;
        this.study = study;
        this.sync = sync;
        this.dashboard = dashboard;
        this.clock = clock;
    }

    private LocalDate orToday(LocalDate d) {
        return d != null ? d : LocalDate.now(clock);
    }

    // ---------- meta ----------

    /** Open endpoint (no token) for uptime checks. */
    @GetMapping("/ping")
    Map<String, String> ping() { return Map.of("status", "ok"); }

    /** The login screen calls this to check the token. */
    @GetMapping("/auth/check")
    Map<String, Object> authCheck() { return Map.of("ok", true, "today", LocalDate.now(clock).toString()); }

    // ---------- profile ----------

    @GetMapping("/profile")
    ProfileDto profile() { return profiles.toDto(profiles.get()); }

    @PutMapping("/profile")
    ProfileDto updateProfile(@Valid @RequestBody ProfileDto d) { return profiles.update(d); }

    // ---------- dashboard + stats ----------

    @GetMapping("/dashboard")
    Dashboard dashboard(@RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return dashboard.today(orToday(date));
    }

    @GetMapping("/stats/weekly")
    WeeklyStats weekly(@RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate end) {
        return dashboard.week(orToday(end));
    }

    // ---------- transactions ----------

    @GetMapping("/transactions/month")
    MonthSummary month(@RequestParam(required = false) String month) {
        return txns.month(month != null ? YearMonth.parse(month) : YearMonth.now(clock));
    }

    @GetMapping("/transactions/categories")
    List<String> categories() { return txns.categories(); }

    @PostMapping("/transactions")
    @ResponseStatus(HttpStatus.CREATED)
    TxnResponse createTxn(@Valid @RequestBody TxnRequest r) { return txns.create(r); }

    @PutMapping("/transactions/{id}")
    TxnResponse updateTxn(@PathVariable Long id, @Valid @RequestBody TxnRequest r) { return txns.update(id, r); }

    @DeleteMapping("/transactions/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void deleteTxn(@PathVariable Long id) { txns.delete(id); }

    // ---------- foods + food logs ----------

    @GetMapping("/foods")
    List<FoodResponse> foods(@RequestParam(required = false) String q) { return food.search(q); }

    @PostMapping("/foods")
    @ResponseStatus(HttpStatus.CREATED)
    FoodResponse createFood(@Valid @RequestBody FoodRequest r) { return food.create(r); }

    @PutMapping("/foods/{id}")
    FoodResponse updateFood(@PathVariable Long id, @Valid @RequestBody FoodRequest r) { return food.update(id, r); }

    @DeleteMapping("/foods/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void deleteFood(@PathVariable Long id) { food.delete(id); }

    @GetMapping("/food-logs")
    FoodDay foodDay(@RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return food.day(orToday(date));
    }

    @PostMapping("/food-logs")
    @ResponseStatus(HttpStatus.CREATED)
    FoodLogResponse logFood(@Valid @RequestBody FoodLogRequest r) { return food.log(r); }

    @DeleteMapping("/food-logs/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void deleteFoodLog(@PathVariable Long id) { food.deleteLog(id); }

    // ---------- water ----------

    @GetMapping("/water")
    WaterDay waterDay(@RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return water.day(orToday(date));
    }

    @PostMapping("/water")
    @ResponseStatus(HttpStatus.CREATED)
    WaterDay addWater(@Valid @RequestBody WaterRequest r) { return water.add(r); }

    @DeleteMapping("/water/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void deleteWater(@PathVariable Long id) { water.delete(id); }

    // ---------- workouts ----------

    @GetMapping("/workouts")
    List<WorkoutResponse> workoutDay(@RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return workouts.day(orToday(date));
    }

    @GetMapping("/workouts/types")
    List<WorkoutType> workoutTypes() { return WorkoutService.TYPES; }

    @GetMapping("/workouts/estimate")
    Map<String, Integer> estimate(@RequestParam String type, @RequestParam int durationMin) {
        return Map.of("kcal", workouts.estimateKcal(type, durationMin));
    }

    @PostMapping("/workouts")
    @ResponseStatus(HttpStatus.CREATED)
    WorkoutResponse addWorkout(@Valid @RequestBody WorkoutRequest r) { return workouts.createManual(r); }

    @DeleteMapping("/workouts/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void deleteWorkout(@PathVariable Long id) { workouts.delete(id); }

    // ---------- study ----------

    @GetMapping("/study")
    StudyDay studyDay(@RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return study.day(orToday(date));
    }

    @GetMapping("/study/names")
    List<String> studyNames() { return study.recentNames(); }

    @PostMapping("/study/start")
    @ResponseStatus(HttpStatus.CREATED)
    StudyResponse startStudy(@Valid @RequestBody StudyStartRequest r) { return study.start(r); }

    @PostMapping("/study/{id}/pause")
    StudyResponse pause(@PathVariable Long id) { return study.pause(id); }

    @PostMapping("/study/{id}/resume")
    StudyResponse resume(@PathVariable Long id) { return study.resume(id); }

    @PostMapping("/study/{id}/stop")
    StudyResponse stop(@PathVariable Long id, @Valid @RequestBody(required = false) StudyStopRequest r) {
        return study.stop(id, r);
    }

    @DeleteMapping("/study/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void deleteStudy(@PathVariable Long id) { study.delete(id); }

    // ---------- Apple Health sync ----------

    /** Called by the iPhone Shortcut. Idempotent: safe to call many times a day. */
    @PostMapping("/sync/health")
    SyncResult syncHealth(@RequestBody HealthSyncRequest r) { return sync.sync(r); }
}
