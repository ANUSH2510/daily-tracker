package com.anush.tracker.service;

import com.anush.tracker.dto.Dto.*;
import com.anush.tracker.entity.Food;
import com.anush.tracker.entity.FoodLog;
import com.anush.tracker.entity.MealType;
import com.anush.tracker.repository.FoodLogRepository;
import com.anush.tracker.repository.FoodRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.LocalDate;
import java.util.*;

@Service
public class FoodService {

    private final FoodRepository foods;
    private final FoodLogRepository logs;
    private final ProfileService profiles;
    private final Clock clock;

    public FoodService(FoodRepository foods, FoodLogRepository logs, ProfileService profiles, Clock clock) {
        this.foods = foods;
        this.logs = logs;
        this.profiles = profiles;
        this.clock = clock;
    }

    // ----- food master list -----

    public List<FoodResponse> search(String q) {
        List<Food> list = (q == null || q.isBlank())
                ? foods.findAllByOrderByNameAsc()
                : foods.findByNameContainingIgnoreCaseOrderByNameAsc(q.trim());
        return list.stream().map(this::toDto).toList();
    }

    @Transactional
    public FoodResponse create(FoodRequest r) {
        if (foods.existsByNameIgnoreCase(r.name().trim())) {
            throw new IllegalArgumentException("A food named '" + r.name().trim() + "' already exists");
        }
        Food f = new Food();
        apply(f, r);
        return toDto(foods.save(f));
    }

    @Transactional
    public FoodResponse update(Long id, FoodRequest r) {
        Food f = foods.findById(id).orElseThrow(() -> new NotFoundException("Food", id));
        apply(f, r);
        return toDto(f);
    }

    @Transactional
    public void delete(Long id) {
        if (logs.existsByFoodId(id)) {
            throw new IllegalArgumentException("This food is used in your logs, so it can't be deleted. Edit it instead.");
        }
        foods.deleteById(id);
    }

    // ----- daily logs -----

    @Transactional
    public FoodLogResponse log(FoodLogRequest r) {
        Food f = foods.findById(r.foodId()).orElseThrow(() -> new NotFoundException("Food", r.foodId()));
        FoodLog l = new FoodLog();
        l.setFood(f);
        l.setGrams(r.grams());
        l.setMeal(r.meal());
        l.setLogDate(r.date() != null ? r.date() : LocalDate.now(clock));
        return toDto(logs.save(l));
    }

    @Transactional
    public void deleteLog(Long id) {
        if (!logs.existsById(id)) throw new NotFoundException("Food log", id);
        logs.deleteById(id);
    }

    public FoodDay day(LocalDate date) {
        List<FoodLogResponse> items = logs.findByLogDateOrderByCreatedAtAsc(date).stream().map(this::toDto).toList();
        List<MealGroup> meals = groupByMeal(items);
        Nutrients total = meals.stream().map(MealGroup::totals).reduce(Nutrients.ZERO, Nutrients::plus).rounded();
        return new FoodDay(date, meals, total, profiles.get().getCalorieGoal());
    }

    /** Always returns all four meals in order, so the UI can show an empty "Dinner" with an Add button. */
    public static List<MealGroup> groupByMeal(List<FoodLogResponse> items) {
        Map<MealType, List<FoodLogResponse>> byMeal = new EnumMap<>(MealType.class);
        for (MealType m : MealType.values()) byMeal.put(m, new ArrayList<>());
        items.forEach(i -> byMeal.get(i.meal()).add(i));
        List<MealGroup> out = new ArrayList<>();
        byMeal.forEach((meal, list) -> out.add(new MealGroup(meal, list,
                list.stream().map(FoodLogResponse::nutrients).reduce(Nutrients.ZERO, Nutrients::plus).rounded())));
        return out;
    }

    public Nutrients totalBetween(LocalDate from, LocalDate to, Map<LocalDate, Nutrients> perDayOut) {
        Nutrients total = Nutrients.ZERO;
        for (FoodLog l : logs.findByLogDateBetween(from, to)) {
            Nutrients n = nutrients(l);
            total = total.plus(n);
            if (perDayOut != null) perDayOut.merge(l.getLogDate(), n, Nutrients::plus);
        }
        return total;
    }

    static Nutrients nutrients(FoodLog l) {
        Food f = l.getFood();
        return new Nutrients(l.scale(f.getKcalPer100g()), l.scale(f.getProteinPer100g()),
                l.scale(f.getCarbsPer100g()), l.scale(f.getFatPer100g()));
    }

    FoodLogResponse toDto(FoodLog l) {
        return new FoodLogResponse(l.getId(), l.getFood().getId(), l.getFood().getName(), l.getGrams(), l.getMeal(),
                l.getLogDate(), nutrients(l).rounded());
    }

    FoodResponse toDto(Food f) {
        return new FoodResponse(f.getId(), f.getName(), f.getKcalPer100g(), f.getProteinPer100g(),
                f.getCarbsPer100g(), f.getFatPer100g(), f.getServingName(), f.getServingGrams());
    }

    private void apply(Food f, FoodRequest r) {
        f.setName(r.name().trim());
        f.setKcalPer100g(r.kcalPer100g());
        f.setProteinPer100g(r.proteinPer100g());
        f.setCarbsPer100g(r.carbsPer100g());
        f.setFatPer100g(r.fatPer100g());
        boolean hasServing = r.servingName() != null && !r.servingName().isBlank() && r.servingGrams() != null;
        f.setServingName(hasServing ? r.servingName().trim() : null);
        f.setServingGrams(hasServing ? r.servingGrams() : null);
    }
}
