package com.anush.tracker.service;

import com.anush.tracker.dto.Dto.*;
import com.anush.tracker.entity.*;
import com.anush.tracker.repository.*;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.*;
import java.util.function.Predicate;

/**
 * Builds the Today screen and weekly stats in one call each, so the phone makes one request
 * instead of seven.
 *
 * Energy model:
 *   burned  = resting (Apple "Resting Energy", else BMR formula)
 *           + active  (Apple "Active Energy": already includes walking and Watch-tracked workouts)
 *           + manual workouts (ones you typed in; Apple doesn't know about those)
 *   balance = eaten − burned   (negative = deficit)
 */
@Service
public class DashboardService {

    private final ProfileService profiles;
    private final FoodService foodService;
    private final TransactionService txnService;
    private final StudyService studyService;
    private final WorkoutService workoutService;
    private final HealthDailyRepository healthRepo;
    private final WorkoutRepository workoutRepo;
    private final WaterLogRepository waterRepo;
    private final StudySessionRepository studyRepo;
    private final TransactionRepository txnRepo;
    private final Clock clock;

    public DashboardService(ProfileService profiles, FoodService foodService, TransactionService txnService,
                            StudyService studyService, WorkoutService workoutService,
                            HealthDailyRepository healthRepo, WorkoutRepository workoutRepo,
                            WaterLogRepository waterRepo, StudySessionRepository studyRepo,
                            TransactionRepository txnRepo, Clock clock) {
        this.profiles = profiles;
        this.foodService = foodService;
        this.txnService = txnService;
        this.studyService = studyService;
        this.workoutService = workoutService;
        this.healthRepo = healthRepo;
        this.workoutRepo = workoutRepo;
        this.waterRepo = waterRepo;
        this.studyRepo = studyRepo;
        this.txnRepo = txnRepo;
        this.clock = clock;
    }

    public Dashboard today(LocalDate date) {
        UserProfile p = profiles.get();
        Optional<HealthDaily> h = healthRepo.findById(date);

        int steps = h.map(HealthDaily::getSteps).orElse(0);
        int active = h.map(HealthDaily::getActiveKcal).orElse(0);
        Integer restingFromHealth = h.map(HealthDaily::getRestingKcal).orElse(null);
        int resting = restingFromHealth != null && restingFromHealth > 0 ? restingFromHealth : p.bmr();

        List<WorkoutResponse> workouts = workoutService.day(date);
        int manualKcal = workouts.stream().filter(w -> w.source() == WorkoutSource.MANUAL)
                .mapToInt(WorkoutResponse::kcal).sum();

        FoodDay food = foodService.day(date);
        int eaten = (int) Math.round(food.totals().kcal());
        int burned = resting + active + manualKcal;

        int water = waterRepo.findByLogDateOrderByLoggedAtAsc(date).stream().mapToInt(WaterLog::getMl).sum();
        StudyDay study = studyService.day(date);

        YearMonth ym = YearMonth.from(date);
        List<TxnResponse> todayTxns = txnService.between(date, date);
        BigDecimal spentToday = todayTxns.stream().filter(t -> t.type() == TxnType.EXPENSE)
                .map(TxnResponse::amount).reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal spentMonth = txnService.spent(ym.atDay(1), date);

        return new Dashboard(date, p.getName(),
                steps, p.getStepGoal(), p.getStepStretchGoal(), h.map(HealthDaily::getSyncedAt).orElse(null),
                resting, restingFromHealth != null && restingFromHealth > 0, active, p.getActiveKcalGoal(),
                manualKcal, burned, eaten, eaten - burned, p.getCalorieGoal(), food.totals(),
                water, p.getWaterGoalMl(),
                study.totalSeconds(), p.getStudyGoalMin(), studyService.current(),
                spentToday, spentMonth, p.getMonthlyBudget(), todayTxns,
                food.meals(), workouts);
    }

    public WeeklyStats week(LocalDate end) {
        UserProfile p = profiles.get();
        LocalDate from = end.minusDays(6);
        Map<LocalDate, DayStats> days = collect(from, end, p);

        List<DayStats> list = new ArrayList<>(days.values());
        int avgSteps = (int) list.stream().mapToInt(DayStats::steps).average().orElse(0);
        int avgEaten = (int) list.stream().mapToInt(DayStats::eatenKcal).average().orElse(0);
        int avgBurned = (int) list.stream().mapToInt(DayStats::burnedKcal).average().orElse(0);
        int study = list.stream().mapToInt(DayStats::studyMin).sum();
        BigDecimal spent = list.stream().map(DayStats::spent).reduce(BigDecimal.ZERO, BigDecimal::add);

        return new WeeklyStats(from, end, list, avgSteps, avgEaten, avgBurned, study, spent,
                streaks(p), p.getStepGoal(), p.getWaterGoalMl(), p.getStudyGoalMin());
    }

    /**
     * Consecutive days a goal was met, counting back from today. Today only counts once it's met,
     * so an unfinished morning doesn't reset your streak to zero.
     */
    Streaks streaks(UserProfile p) {
        LocalDate today = LocalDate.now(clock);
        Map<LocalDate, DayStats> d = collect(today.minusDays(89), today, p);
        return new Streaks(
                streak(d, today, s -> s.steps() >= p.getStepGoal()),
                streak(d, today, s -> s.waterMl() >= p.getWaterGoalMl()),
                streak(d, today, s -> s.studyMin() >= p.getStudyGoalMin()));
    }

    static int streak(Map<LocalDate, DayStats> d, LocalDate today, Predicate<DayStats> met) {
        LocalDate day = today;
        DayStats t = d.get(today);
        if (t == null || !met.test(t)) day = today.minusDays(1);
        int count = 0;
        while (d.containsKey(day) && met.test(d.get(day))) {
            count++;
            day = day.minusDays(1);
        }
        return count;
    }

    /** Loads each table once for the whole range and buckets by date: O(rows), not O(days × queries). */
    private Map<LocalDate, DayStats> collect(LocalDate from, LocalDate to, UserProfile p) {
        Map<LocalDate, HealthDaily> health = new HashMap<>();
        healthRepo.findByDateBetween(from, to).forEach(h -> health.put(h.getDate(), h));

        Map<LocalDate, Nutrients> eaten = new HashMap<>();
        foodService.totalBetween(from, to, eaten);

        Map<LocalDate, int[]> work = new HashMap<>(); // [manualKcal, minutes]
        workoutRepo.findByWorkDateBetween(from, to).forEach(w -> {
            int[] a = work.computeIfAbsent(w.getWorkDate(), k -> new int[2]);
            if (w.getSource() == WorkoutSource.MANUAL) a[0] += w.getKcal();
            a[1] += w.getDurationMin();
        });

        Map<LocalDate, Integer> water = new HashMap<>();
        waterRepo.findByLogDateBetween(from, to).forEach(w -> water.merge(w.getLogDate(), w.getMl(), Integer::sum));

        Instant now = Instant.now(clock);
        Map<LocalDate, Long> study = new HashMap<>();
        studyRepo.findBySessionDateBetween(from, to).forEach(s -> study.merge(s.getSessionDate(), s.elapsedSeconds(now), Long::sum));

        Map<LocalDate, BigDecimal> spent = new HashMap<>();
        txnRepo.findByTxnDateBetweenOrderByTxnDateDescCreatedAtDesc(from, to).stream()
                .filter(t -> t.getType() == TxnType.EXPENSE)
                .forEach(t -> spent.merge(t.getTxnDate(), t.getAmount(), BigDecimal::add));

        Map<LocalDate, DayStats> out = new LinkedHashMap<>();
        int bmr = p.bmr();
        for (LocalDate d = from; !d.isAfter(to); d = d.plusDays(1)) {
            HealthDaily h = health.get(d);
            int[] wk = work.getOrDefault(d, new int[2]);
            int resting = h != null && h.getRestingKcal() != null && h.getRestingKcal() > 0 ? h.getRestingKcal() : bmr;
            int active = h != null ? h.getActiveKcal() : 0;
            out.put(d, new DayStats(d,
                    h != null ? h.getSteps() : 0,
                    (int) Math.round(eaten.getOrDefault(d, Nutrients.ZERO).kcal()),
                    resting + active + wk[0],
                    water.getOrDefault(d, 0),
                    (int) (study.getOrDefault(d, 0L) / 60),
                    spent.getOrDefault(d, BigDecimal.ZERO),
                    wk[1]));
        }
        return out;
    }
}
