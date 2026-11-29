package com.anush.tracker.entity;

import jakarta.persistence.*;

/** Single row (id = 1): body stats for BMR and all daily goals. */
@Entity
@Table(name = "user_profile")
public class UserProfile {

    public static final long SINGLETON_ID = 1L;

    @Id
    private Long id = SINGLETON_ID;

    private String name = "Anush";
    private double weightKg = 65;
    private double heightCm = 172;
    private int age = 20;

    @Enumerated(EnumType.STRING)
    private Sex sex = Sex.MALE;

    private int stepGoal = 10_000;
    private int stepStretchGoal = 15_000;
    private int waterGoalMl = 3_000;
    private int calorieGoal = 2_200;
    private int activeKcalGoal = 600;
    private int studyGoalMin = 240;
    private int monthlyBudget = 10_000;

    /** Mifflin-St Jeor resting energy (kcal/day). Used when Apple Health doesn't send resting energy. */
    public int bmr() {
        double base = 10 * weightKg + 6.25 * heightCm - 5 * age;
        return (int) Math.round(sex == Sex.MALE ? base + 5 : base - 161);
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public double getWeightKg() { return weightKg; }
    public void setWeightKg(double weightKg) { this.weightKg = weightKg; }
    public double getHeightCm() { return heightCm; }
    public void setHeightCm(double heightCm) { this.heightCm = heightCm; }
    public int getAge() { return age; }
    public void setAge(int age) { this.age = age; }
    public Sex getSex() { return sex; }
    public void setSex(Sex sex) { this.sex = sex; }
    public int getStepGoal() { return stepGoal; }
    public void setStepGoal(int stepGoal) { this.stepGoal = stepGoal; }
    public int getStepStretchGoal() { return stepStretchGoal; }
    public void setStepStretchGoal(int stepStretchGoal) { this.stepStretchGoal = stepStretchGoal; }
    public int getWaterGoalMl() { return waterGoalMl; }
    public void setWaterGoalMl(int waterGoalMl) { this.waterGoalMl = waterGoalMl; }
    public int getCalorieGoal() { return calorieGoal; }
    public void setCalorieGoal(int calorieGoal) { this.calorieGoal = calorieGoal; }
    public int getActiveKcalGoal() { return activeKcalGoal; }
    public void setActiveKcalGoal(int activeKcalGoal) { this.activeKcalGoal = activeKcalGoal; }
    public int getStudyGoalMin() { return studyGoalMin; }
    public void setStudyGoalMin(int studyGoalMin) { this.studyGoalMin = studyGoalMin; }
    public int getMonthlyBudget() { return monthlyBudget; }
    public void setMonthlyBudget(int monthlyBudget) { this.monthlyBudget = monthlyBudget; }
}
