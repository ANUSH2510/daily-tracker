# Daily Tracker

An all-in-one personal tracker for one person:

- **Money:** income and expenses, monthly budget, spending by category
- **Food:** log what you ate in grams (or pieces); calories, protein, carbs and fat are calculated
- **Steps and calories burned:** synced from Apple Health (iPhone / Apple Watch) with an iPhone Shortcut
- **Workouts:** synced from Apple Fitness, or typed in by hand (calories estimated with MET)
- **Water:** one-tap logging
- **Study sessions:** a named timer ("Mock Interview") that survives closing the app
- **Weekly stats:** charts and streaks

**Stack:** Java 21 · Spring Boot 3 · Spring Data JPA · PostgreSQL (H2 locally) · React 18 · TypeScript · Tailwind CSS 4 · Framer Motion · Recharts · installable PWA.

---

## How it fits together

```
 iPhone
 ├─ Safari "Add to Home Screen" ─── React PWA ──┐
 └─ Shortcuts automation ──────────────────────┤   HTTPS + token
     (reads Apple Health)                       ▼
                                   Spring Boot (one jar)
                                   ├─ /api/**   REST controllers → services → JPA
                                   └─ /**       the built React app (static files)
                                                 │
                                             PostgreSQL
```

The React build goes inside the Spring Boot jar, so there is **one server and one URL**, with no CORS setup.

---

## Run it on your laptop

You need **Java 21**, **Maven** and **Node 20+**.

```bash
# 1. Backend (uses an H2 file database in backend/data/, nothing to install)
cd backend
APP_TOKEN=dev-token mvn spring-boot:run        # Windows PowerShell: $env:APP_TOKEN="dev-token"; mvn spring-boot:run

# 2. Frontend with hot reload (new terminal)
cd frontend
npm install
npm run dev                                    # http://localhost:5173  (proxies /api to :8080)
```

Open http://localhost:5173 and unlock with `dev-token`.

Run the tests:

```bash
cd backend && mvn test
```

To serve everything from Spring Boot (like in production), run `npm run build` in `frontend/`. That writes into `backend/src/main/resources/static/`. Then open http://localhost:8080.

With Docker (Postgres + app): `docker compose up --build`, then open http://localhost:8080.

---

## Deploy for free (needed for the iPhone)

The Shortcut and the home-screen app need a public **HTTPS** URL. One free setup:

1. **Database:** create a free Postgres on [Neon](https://neon.tech) or [Supabase](https://supabase.com). Copy the host, database, user and password.
2. **App:** push this folder to GitHub, then on [Render](https://render.com) create a **Web Service** from the repo. Render detects the `Dockerfile`. Add these environment variables:

   | Variable | Example |
   |---|---|
   | `DB_URL` | `jdbc:postgresql://<host>/<db>?sslmode=require` |
   | `DB_USER` | from Neon/Supabase |
   | `DB_PASSWORD` | from Neon/Supabase |
   | `APP_TOKEN` | a long random string: `openssl rand -hex 24` |
   | `APP_ZONE` | `Asia/Kolkata` |

3. Set the health check path to `/api/ping`.

> Free web services usually **sleep after ~15 minutes idle** and take up to a minute to wake. The first open (or a Shortcut run) after a while can be slow or time out. Run it again and it works. Check each provider's current free-tier limits.

### Install on your iPhone

Open your Render URL in **Safari** → **Share** → **Add to Home Screen**. It opens full screen with its own icon, like a normal app. Unlock it once with your `APP_TOKEN`.

---

## Apple Health sync with Shortcuts

iPhone apps need Apple's paid developer program to read HealthKit directly. The free route: the **Shortcuts** app reads Apple Health and POSTs the numbers to this app.

**Endpoint:** `POST https://<your-app>/api/sync/health`
**Header:** `X-API-Key: <your APP_TOKEN>`
**Body (JSON):**

```json
{ "steps": 11240, "activeKcal": 420, "restingKcal": 1650 }
```

Every field is optional. `date` defaults to today in `APP_ZONE`. Sending it again just **overwrites** today's numbers (idempotent), so run it as often as you like.

### Build the Shortcut (about 5 minutes)

Menu names can differ slightly between iOS versions.

1. Open **Shortcuts** → **+** → name it **Sync Health**.
2. Add **Find Health Samples**:
   - *Type*: **Steps**, filter *Start Date* **is today**
   - Set **Group By: Day** if your iOS offers it. That returns Apple's own daily total and avoids counting iPhone and Watch steps twice.
3. Add **Calculate Statistics** → **Sum** (skip this if Group By already gave one number). Rename the result `Steps`.
4. Repeat steps 2–3 for **Active Energy** (name it `Active`) and **Resting Energy** (name it `Resting`).
5. Add **Get Contents of URL**:
   - URL: `https://<your-app>/api/sync/health`
   - Method: **POST**
   - Headers: `X-API-Key` → your token
   - Request Body: **JSON**, with three **Number** fields: `steps` → `Steps`, `activeKcal` → `Active`, `restingKcal` → `Resting`
6. Run it once and allow Health access. The **Today** screen should show "Apple Health · <time>".
7. Check that the step number matches the Health app. If it's about double, turn on **Group By: Day** (step 2).

### Make it automatic

Shortcuts → **Automation** → **+** → **Time of Day**. Add a few times, for example 1 PM, 6 PM and 10 PM. Choose **Run Immediately** and pick **Sync Health**.

**Limitation:** iOS locks Health data while the phone is locked, so a run at a locked moment can fail. Pick times when you usually use your phone, or add **Sync Health** to your home screen and tap it. One run near bedtime gives you the day's final total.

### Optional: sync workouts too

Add **Find Health Samples** (*Type*: **Workouts**, today) → **Repeat with Each** → build a **Dictionary** with `type`, `durationMin`, `kcal` and `start` (use **Format Date → ISO 8601** for `start`). Add each to a list variable, then put that list in the JSON body as `workouts` (type **Array**). The server stores each workout once, however often it syncs.

---

## How calories are calculated

```
food kcal      = grams × kcal_per_100g / 100           (same for protein, carbs, fat)
resting burn   = Apple "Resting Energy", or the Mifflin-St Jeor BMR:
                 10·kg + 6.25·cm − 5·age + 5 (male) / −161 (female)
active burn    = Apple "Active Energy" (walking + Watch-tracked workouts)
               + manual workouts: MET × kg × hours
balance        = eaten − (resting + active)            negative = deficit
```

The 30 starter foods (idli, dosa, sambar, rice, chapati…) have **approximate** per-100 g values for typical home cooking. Edit them in **Food → My foods** to match how you cook, or add your own from a pack label.

---

## API

All endpoints are under `/api` and need `Authorization: Bearer <token>` or `X-API-Key: <token>` (except `/api/ping`). Every `date` parameter is optional and defaults to today.

| Method | Path | What it does |
|---|---|---|
| GET | `/dashboard?date=` | Everything for the Today screen in one call |
| GET | `/stats/weekly?end=` | 7 days of totals + streaks |
| GET/PUT | `/profile` | Body stats and goals |
| GET | `/transactions/month?month=2026-11` | Month summary + list |
| POST/PUT/DELETE | `/transactions[/{id}]` | Add / edit / delete |
| GET | `/foods?q=` | Search the food list |
| POST/PUT/DELETE | `/foods[/{id}]` | Manage foods |
| GET | `/food-logs?date=` | A day's meals with nutrients |
| POST/DELETE | `/food-logs[/{id}]` | `{foodId, grams, meal}` |
| GET/POST/DELETE | `/water[/{id}]` | `{ml}` |
| GET/POST/DELETE | `/workouts[/{id}]` | Manual workouts `{type, durationMin, kcal?}` |
| GET | `/workouts/types` | Workout types with MET values |
| GET | `/study?date=` | Sessions + total + running session |
| POST | `/study/start` | `{name}` (409 if one is already running) |
| POST | `/study/{id}/pause` · `/resume` · `/stop` | Timer controls |
| POST | `/sync/health` | Apple Health numbers from the Shortcut |

---

## Design decisions (good interview talking points)

- **Idempotent sync.** `health_daily` is keyed by date and overwritten on each sync. Synced workouts have a unique `externalId`. Retries and repeated automations can never double-count.
- **Timer as timestamps, not a counter.** A study session stores `startTime`, `pausedSeconds` and `pausedAt`. Elapsed time is calculated on read, so the timer is correct after closing the app, a refresh or a server restart.
- **Nutrients calculated, not stored.** A food log stores only grams. Nutrients come from the food's per-100 g values, so there's one source of truth.
- **Money in `BigDecimal`.** No floating-point rounding errors on amounts.
- **One `Clock` bean in your time zone.** "Today" means today in India even though the server runs in UTC, and tests can pin the time.
- **DTOs (records) at the API edge.** Entities never leave the service layer.
- **One request per screen.** `/dashboard` aggregates seven tables; weekly stats load each table once for the whole range, instead of once per day.

---

## Project layout

```
backend/src/main/java/com/anush/tracker/
  config/       Clock bean, token filter, serving the React app
  entity/       JPA entities (tables)
  repository/   Spring Data interfaces (queries from method names)
  service/      business logic: calories, timers, sync, dashboard, streaks
  web/          REST controller + error handling
  dto/          request/response records
frontend/src/
  lib/          API client, types, formatting, data hooks
  components/   UI kit, rings, bottom sheets (all the "add" forms)
  pages/        Today, Food, Money, Study, Stats, Settings, Login
```

## Ideas for later

- Multiple users: Spring Security + JWT, and a `user_id` on every table
- Food search from an external database (e.g. Open Food Facts) and barcode scanning
- Push reminders (drink water, log dinner) via Web Push
- CSV export of transactions
- Flyway migrations in place of `ddl-auto: update` once the schema settles
