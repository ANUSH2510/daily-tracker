package com.anush.tracker.entity;

import jakarta.persistence.*;

import java.time.Instant;
import java.time.LocalDate;

@Entity
@Table(name = "food_logs", indexes = @Index(name = "idx_food_log_date", columnList = "logDate"))
public class FoodLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "food_id")
    private Food food;

    private double grams;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private MealType meal;

    @Column(nullable = false)
    private LocalDate logDate;

    private Instant createdAt = Instant.now();

    /** grams × per-100g value / 100 */
    public double scale(double per100g) {
        return per100g * grams / 100.0;
    }

    public Long getId() { return id; }
    public Food getFood() { return food; }
    public void setFood(Food food) { this.food = food; }
    public double getGrams() { return grams; }
    public void setGrams(double grams) { this.grams = grams; }
    public MealType getMeal() { return meal; }
    public void setMeal(MealType meal) { this.meal = meal; }
    public LocalDate getLogDate() { return logDate; }
    public void setLogDate(LocalDate logDate) { this.logDate = logDate; }
    public Instant getCreatedAt() { return createdAt; }
}
