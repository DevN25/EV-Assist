# EV-Assist Backend Architecture Skeleton

This document serves as the structural foundation for Phase 2B (Backend Development). It defines the physical folder structure, architectural patterns, module responsibilities, and system strategies required for a production-ready Node.js/Express application.

---

## 1. Folder Structure Overview

```text
/backend
└── /src
    ├── /config         # Environment variables, DB connection, third-party API configs.
    ├── /controllers    # Express route handlers. Parses requests and formats responses.
    ├── /jobs           # Background queue workers (e.g., BullMQ for heavy calculations).
    ├── /middleware     # Express middlewares (Auth, Rate Limiting, Error Handling).
    ├── /models         # Mongoose schemas and database interaction logic.
    ├── /routes         # API endpoint definitions mapped to controllers.
    ├── /services       # Core business logic, algorithms, and external API calls.
    ├── /utils          # Reusable pure functions (Math, GeoJSON parsing, Formatters).
    └── /validators     # Request payload validation schemas (e.g., Joi or Zod).
```

---

## 2. Module Responsibilities & 3. Service Dependencies

### 1. Auth Module
- **Responsibilities:** User registration, login authentication, password hashing, and JWT issuance.
- **Dependencies:** `UserModel`, `AuthService`.

### 2. Trip Module
- **Responsibilities:** The master orchestrator. Handles trip creation, history retrieval, and coordinates the entire planning pipeline.
- **Dependencies:** `RouteService`, `BatteryService`, `OptimizationService`, `ScoringService`, `TourismService`.

### 3. Vehicle Module
- **Responsibilities:** Manage the catalog of EVs and user garages. Provide specs for calculations.
- **Dependencies:** `VehicleModel`.

### 4. Charging Module
- **Responsibilities:** Discover and cache charging stations. Fetch real-time statuses.
- **Dependencies:** `ChargingStationModel`, OpenChargeMap API, OCPI Webhooks.

### 5. Weather Module
- **Responsibilities:** Fetch forecast data for route segments. Manage TTL caching to save API calls.
- **Dependencies:** `WeatherCacheModel`, OpenWeatherMap API.

### 6. RAI Module (Range Anxiety Index)
- **Responsibilities:** Calculate the psychological risk score based on normalized trip metrics.
- **Dependencies:** Relies on data payloads passed from the Trip orchestrator. No direct DB/API calls.

### 7. RRS Module (Route Reliability Score)
- **Responsibilities:** Evaluate structural route safety based on maximum charger gaps and density.
- **Dependencies:** Relies on distance calculations (`GeoUtils`) and `ChargingStationModel` uptime stats.

### 8. Replanning Module (Dynamic Engine)
- **Responsibilities:** Monitor telemetry webhooks. Detect anomalies (battery drop). Trigger reroutes.
- **Dependencies:** `TripModel`, `OptimizationService`, `RouteService`, `QueueService` (for background processing).

### 9. Tourism Module
- **Responsibilities:** Fetch and filter curated leisure POIs matched to charging dwell times.
- **Dependencies:** `TourismRecommendationsModel`, Google Places API.

### 10. Analytics Module
- **Responsibilities:** Aggregate trip data for user dashboards (total distance, average RAI).
- **Dependencies:** `TripAnalyticsModel`, `TripModel`.

### 11. Cost Module
- **Responsibilities:** Calculate energy costs based on charging station pricing, vehicle efficiency, and alternative route toll costs.
- **Dependencies:** `CostService`, `ChargingStationModel`.

### 12. Notification Module
- **Responsibilities:** Dispatch alerts (WebSockets, Push, Email) to users for dynamic replanning events and critical battery warnings.
- **Dependencies:** `NotificationService`.

### 13. Preference Module
- **Responsibilities:** Manage user routing preferences (e.g., avoid tolls, prefer fast chargers, tourism budget).
- **Dependencies:** `PreferenceService`, `UserModel`.

### 14. Alternative Route Module
- **Responsibilities:** Generate and evaluate multiple path permutations (Fastest vs. Safest vs. Most Scenic) and rank them by RAI/RRS.
- **Dependencies:** `RouteService`, `OptimizationService`.

### 15. Audit Module
- **Responsibilities:** Maintain an immutable ledger of system actions (replans, failures, login attempts) for debugging and analytics.
- **Dependencies:** `AuditLogModel`.

---

## 4. Controller Responsibilities
Controllers in EV-Assist MUST remain "thin". Their sole responsibilities are to:
1. Extract and sanitize parameters from `req.body`, `req.params`, and `req.query`.
2. Pass the data to the appropriate `Service` class.
3. Await the response from the Service.
4. Format and send the standard HTTP response (`res.status(200).json(...)`).
*No business logic, algorithms, or database queries should exist in the controller layer.*

---

## 5. Route Design
RESTful design principles will be enforced across all modules:
- **Auth:** `POST /api/v1/auth/register`, `POST /api/v1/auth/login`
- **Vehicles:** `GET /api/v1/vehicles`, `GET /api/v1/vehicles/:id`
- **Trips:** `POST /api/v1/trips/plan`, `GET /api/v1/trips/history`
- **Replanning:** `PUT /api/v1/trips/:id/telemetry`
- **Analytics:** `GET /api/v1/analytics/dashboard`

---

## 6. Middleware Design
- **`authMiddleware`:** Extracts JWT from the `Authorization` header, verifies it, and attaches the `req.user` object to the request. Protects private routes.
- **`errorMiddleware`:** A global error handler that catches all exceptions thrown by services and normalizes them into a standard JSON error response (preventing stack-trace leaks).
- **`rateLimiter`:** Crucial for the `/telemetry` endpoint to prevent users/devices from flooding the server with location updates.

---

## 7. Validation Strategy
- We will utilize **Joi** or **Zod** within the `/validators` directory.
- A custom middleware `validateRequest(schema)` will intercept requests before they reach the controller. If the payload is invalid (e.g., negative battery percentage, missing coordinates), it immediately returns a `400 Bad Request`.

---

## 8. Error Handling Strategy
- **Operational Errors:** Services will throw custom `AppError` instances (e.g., `new AppError("Route impossible, gap exceeds safe range", 400)`).
- **Programming Errors:** Bugs that cause crashes.
- The global `errorMiddleware` intercepts these. Operational errors are sent to the client cleanly. Programming errors log to the console (or tools like Sentry) and return a generic `500 Internal Server Error`.

---

## 9. Authentication Architecture
- **Stateless JWT (JSON Web Tokens):** Tokens are issued upon login and signed with a strong secret. They contain the user's `_id` and expire after a set time (e.g., 24 hours).
- **Password Security:** Passwords are never stored in plain text. They are hashed and salted using `bcrypt` via a Mongoose `pre('save')` hook on the User model.

---

## 10. Background Job Architecture
- **Tooling:** A Redis-backed queue system (e.g., **BullMQ**) initialized in the `/jobs` folder.
- **Use Cases:**
  1. **Analytics Aggregation:** The `TripAnalytics` collection is updated via a background worker whenever a trip is marked "COMPLETED", keeping the main event loop fast.
  2. **Dynamic Replanning Engine:** High-speed telemetry ingestion can be offloaded to a queue. If a complex route recalculation is needed, the background worker handles the Google Maps API calls and notifies the client asynchronously via WebSockets.
