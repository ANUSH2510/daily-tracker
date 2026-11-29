package com.anush.tracker.service;

import com.anush.tracker.entity.Food;
import com.anush.tracker.repository.FoodRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.List;

/**
 * Fills the food list on first start (only when it's empty).
 * Values are per 100 g of the food as eaten (cooked), and are APPROXIMATE typical values;
 * home recipes vary a lot with oil and portion. Edit any food in the app to match yours.
 */
@Component
public class FoodSeeder implements CommandLineRunner {

    private final FoodRepository foods;

    public FoodSeeder(FoodRepository foods) {
        this.foods = foods;
    }

    @Override
    public void run(String... args) {
        if (foods.count() > 0) return;
        foods.saveAll(List.of(
                //        name                     kcal  prot  carb   fat  serving   grams
                new Food("Idli",                   140,  4.4, 29.0,  0.5, "piece",   40.0),
                new Food("Plain dosa",             168,  3.9, 29.0,  3.7, "piece",   80.0),
                new Food("Masala dosa",            180,  3.8, 26.0,  6.8, "piece",  150.0),
                new Food("Pongal",                 140,  4.0, 20.0,  5.0, "cup",    200.0),
                new Food("Upma",                   120,  3.0, 18.0,  4.0, "cup",    200.0),
                new Food("Poha",                   130,  2.5, 23.0,  3.5, "cup",    150.0),
                new Food("Sambar",                  65,  3.0,  9.0,  2.0, "cup",    150.0),
                new Food("Rasam",                   30,  1.0,  4.0,  1.0, "cup",    150.0),
                new Food("Coconut chutney",        180,  2.5,  7.0, 16.0, "tbsp",    20.0),
                new Food("White rice (cooked)",    130,  2.7, 28.0,  0.3, "cup",    160.0),
                new Food("Curd rice",              110,  3.0, 17.0,  3.0, "cup",    200.0),
                new Food("Chicken biryani",        170,  8.0, 20.0,  6.0, "plate",  300.0),
                new Food("Dal (cooked)",           110,  6.5, 15.0,  3.0, "cup",    150.0),
                new Food("Vegetable poriyal",       90,  2.0,  9.0,  5.0, "cup",    100.0),
                new Food("Chapati",                300,  9.0, 46.0,  9.0, "piece",   40.0),
                new Food("Paneer",                 265, 18.0,  1.2, 21.0, null,      null),
                new Food("Paneer curry",           180,  8.0,  6.0, 14.0, "cup",    150.0),
                new Food("Chicken breast (cooked)",165, 31.0,  0.0,  3.6, null,      null),
                new Food("Chicken curry",          150, 14.0,  5.0,  8.0, "cup",    150.0),
                new Food("Egg (boiled)",           155, 13.0,  1.1, 11.0, "egg",     50.0),
                new Food("Curd",                    61,  3.5,  4.7,  3.3, "cup",    150.0),
                new Food("Milk (toned)",            58,  3.1,  4.7,  3.0, "glass",  200.0),
                new Food("Tea (milk + sugar)",      40,  1.0,  6.5,  1.0, "cup",    150.0),
                new Food("Filter coffee",           50,  1.5,  7.0,  1.8, "cup",    150.0),
                new Food("Oats (dry)",             389, 16.9, 66.0,  6.9, "cup",     40.0),
                new Food("White bread",            265,  9.0, 49.0,  3.2, "slice",   25.0),
                new Food("Banana",                  89,  1.1, 23.0,  0.3, "piece",  118.0),
                new Food("Apple",                   52,  0.3, 14.0,  0.2, "piece",  180.0),
                new Food("Peanuts",                567, 26.0, 16.0, 49.0, "handful", 30.0),
                new Food("Whey protein",           400, 78.0,  8.0,  6.0, "scoop",   30.0)
        ));
    }
}
