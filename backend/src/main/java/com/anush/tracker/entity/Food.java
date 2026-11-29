package com.anush.tracker.entity;

import jakarta.persistence.*;

/**
 * Master list of foods with nutrients per 100 g.
 * A log only stores grams; nutrients are always calculated from here, so the data lives in one place.
 * servingName/servingGrams let you log "2 chapati" instead of "80 g".
 */
@Entity
@Table(name = "foods")
public class Food {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String name;

    private double kcalPer100g;
    private double proteinPer100g;
    private double carbsPer100g;
    private double fatPer100g;

    /** e.g. "piece", "cup", "scoop" — null when the food is only weighed. */
    private String servingName;
    private Double servingGrams;

    public Food() {}

    public Food(String name, double kcal, double protein, double carbs, double fat, String servingName, Double servingGrams) {
        this.name = name;
        this.kcalPer100g = kcal;
        this.proteinPer100g = protein;
        this.carbsPer100g = carbs;
        this.fatPer100g = fat;
        this.servingName = servingName;
        this.servingGrams = servingGrams;
    }

    public Long getId() { return id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public double getKcalPer100g() { return kcalPer100g; }
    public void setKcalPer100g(double v) { this.kcalPer100g = v; }
    public double getProteinPer100g() { return proteinPer100g; }
    public void setProteinPer100g(double v) { this.proteinPer100g = v; }
    public double getCarbsPer100g() { return carbsPer100g; }
    public void setCarbsPer100g(double v) { this.carbsPer100g = v; }
    public double getFatPer100g() { return fatPer100g; }
    public void setFatPer100g(double v) { this.fatPer100g = v; }
    public String getServingName() { return servingName; }
    public void setServingName(String servingName) { this.servingName = servingName; }
    public Double getServingGrams() { return servingGrams; }
    public void setServingGrams(Double servingGrams) { this.servingGrams = servingGrams; }
}
