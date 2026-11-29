package com.anush.tracker;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.annotation.DirtiesContext;
import org.springframework.test.web.servlet.MockMvc;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/** Starts the real app on an in-memory database and calls the API like the phone would. */
@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:test;MODE=PostgreSQL;DATABASE_TO_LOWER=TRUE",
        "app.token=test-token"
})
@AutoConfigureMockMvc
@DirtiesContext
class ApiIntegrationTest {

    private static final String TOKEN = "Bearer test-token";

    @Autowired
    MockMvc mvc;

    @Test
    void rejectsMissingToken() throws Exception {
        mvc.perform(get("/api/dashboard")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/ping")).andExpect(status().isOk());
    }

    @Test
    void healthSyncIsIdempotent() throws Exception {
        String body = """
                {"date":"2026-11-29","steps":"11240","activeKcal":420.6,
                 "workouts":[{"type":"Running","durationMin":30,"kcal":280,"start":"2026-11-29T06:00:00+05:30"}]}
                """;
        for (int i = 0; i < 3; i++) { // the Shortcut may run several times
            mvc.perform(post("/api/sync/health").header("X-API-Key", "test-token")
                            .contentType(MediaType.APPLICATION_JSON).content(body))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.steps").value(11240))
                    .andExpect(jsonPath("$.activeKcal").value(421));
        }
        mvc.perform(get("/api/workouts?date=2026-11-29").header("Authorization", TOKEN))
                .andExpect(jsonPath("$", hasSize(1)));
    }

    @Test
    void foodLogCalculatesNutrientsFromGrams() throws Exception {
        String foods = mvc.perform(get("/api/foods?q=White rice").header("Authorization", TOKEN))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        long riceId = com.jayway.jsonpath.JsonPath.<Integer>read(foods, "$[0].id");

        mvc.perform(post("/api/food-logs").header("Authorization", TOKEN)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"foodId\":" + riceId + ",\"grams\":200,\"meal\":\"LUNCH\",\"date\":\"2026-11-28\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.nutrients.kcal").value(260.0)); // 130 kcal/100 g × 200 g
    }

    @Test
    void onlyOneStudySessionAtATime() throws Exception {
        String started = mvc.perform(post("/api/study/start").header("Authorization", TOKEN)
                        .contentType(MediaType.APPLICATION_JSON).content("{\"name\":\"Mock Interview\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.active").value(true))
                .andReturn().getResponse().getContentAsString();
        long id = com.jayway.jsonpath.JsonPath.<Integer>read(started, "$.id");

        mvc.perform(post("/api/study/start").header("Authorization", TOKEN)
                        .contentType(MediaType.APPLICATION_JSON).content("{\"name\":\"DSA\"}"))
                .andExpect(status().isConflict());

        mvc.perform(post("/api/study/" + id + "/stop").header("Authorization", TOKEN))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.active").value(false));
    }

    @Test
    void transactionValidation() throws Exception {
        mvc.perform(post("/api/transactions").header("Authorization", TOKEN)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"type\":\"EXPENSE\",\"amount\":-5,\"category\":\"Food\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error", containsString("amount")));
    }
}
