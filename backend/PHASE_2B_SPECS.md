# Phase 2B Implementation Specifications

This document outlines the detailed specifications required to begin writing code for the EV-Assist backend. It translates the theoretical architecture into implementation-ready artifacts for Node.js.

---

## 1. Mongoose Model Specifications
- **User, Vehicle, Trip, ChargingStation, Tourism, Analytics**: Documented fully in `/docs/database`. All models will export Mongoose Schemas using `strict: true` and `timestamps: true`.
- **AuditLog**: New model. 
  - *Fields:* `action_type` (Enum: REPLAN_TRIGGERED, AUTH_FAILURE, CRITICAL_ERROR), `user_id` (ObjectId), `trip_id` (ObjectId, optional), `details` (JSON object), `createdAt` (Date).

## 2. Controller Specifications
Controllers act exclusively as HTTP transport layers. They do not hold business logic. 
- *Implementation Pattern:* Parse `req.body`, `req.params`, and `req.user`. Pass DTOs to the designated `Service`. Await the result and return `res.status(X).json(data)`. Use `catch (err) { next(err); }` to forward exceptions to the global error middleware.

## 3. Route Specifications
Routes are mounted via `express.Router()` and grouped by entity.
- **AuthRoutes**: `POST /register`, `POST /login`
- **TripRoutes**: `POST /plan`, `GET /history`, `GET /:id`
- **TelemetryRoutes**: `PUT /:id/telemetry` (Triggers ReplanningEngine)
- **UserRoutes**: `PUT /preferences`
- **AnalyticsRoutes**: `GET /dashboard`

## 4. Validation Schemas (Joi/Zod)
Payload validation runs before hitting controllers.
- `TripPlanSchema`: Validates `origin`, `destination`, `vehicle_id`, `current_soc` (0-100%).
- `TelemetrySchema`: Validates `lat`, `lng` (GeoJSON strict), `soc`, `speed`.
- `PreferenceSchema`: Validates `max_anxiety_tolerance` (0-100), `trip_mode` (COMMUTE, TOURISM, BUSINESS).

## 5. Middleware Specifications
- `authMiddleware`: Extracts Bearer token, verifies via `jsonwebtoken`, attaches `User` to `req`.
- `rateLimiter`: Caps `/telemetry` endpoints to 10 req/min per user via Redis.
- `errorMiddleware`: Global catch-all. Converts custom `AppError(msg, statusCode)` to a standardized JSON format: `{ success: false, error: message }`.

## 6. Background Job Specifications (BullMQ / Redis)
- `ReplanningQueue`: Absorbs high-frequency telemetry spikes. Prevents the Node event loop from blocking during complex $O(E + V \log V)$ route recalculations.
- `AnalyticsQueue`: Aggregates completed trips overnight using MongoDB Aggregation pipelines.

---

## 7. Service Specifications

### 1. AuthService
- **A. Purpose**: Handle authentication lifecycle.
- **B. Dependencies**: `UserModel`, `AuditLogModel`.
- **C. Inputs**: Email, plain-text password.
- **D. Outputs**: JWT string, sanitized User object.
- **E. Public Methods**: `register()`, `login()`.
- **F. Internal Workflow**: Find user -> Verify bcrypt hash -> Generate JWT -> Log Audit.
- **G. Error Handling**: Throw `401 Unauthorized` on invalid credentials.
- **H. Future Scalability**: Abstract logic to support OAuth (Google/Apple).

### 2. TripService (Orchestrator)
- **A. Purpose**: Core trip orchestration.
- **B. Dependencies**: Route, Battery, Charging, Tourism, Cost, RAI, RRS services.
- **C. Inputs**: Trip Request DTO (`origin`, `destination`, `vehicle_id`).
- **D. Outputs**: Comprehensive `Trip` JSON object.
- **E. Public Methods**: `planTrip()`, `getTripHistory()`.
- **F. Internal Workflow**: Execute Sub-Services sequentially and in parallel where possible -> Aggregate -> Save to DB.
- **G. Error Handling**: Implement MongoDB Transactions. Rollback if trip saving fails.
- **H. Future Scalability**: Sharding logic for heavy user histories.

### 3. VehicleService
- **A. Purpose**: Provide vehicle technical specifications.
- **B. Dependencies**: `VehicleModel`.
- **C. Inputs**: `vehicle_id`.
- **D. Outputs**: Vehicle Spec Object (efficiency, range, connector).
- **E. Public Methods**: `getVehicleSpecs()`.
- **F. Internal Workflow**: DB lookup -> Map to internal memory model.
- **G. Error Handling**: Throw `404` if vehicle deleted or invalid.
- **H. Future Scalability**: Implement Redis caching for the catalog.

### 4. RouteService
- **A. Purpose**: Handle external mapping and polylines.
- **B. Dependencies**: Google Maps API.
- **C. Inputs**: Origin, Destination, Waypoints.
- **D. Outputs**: Polyline, Distance matrix, Elevation profile.
- **E. Public Methods**: `getPrimaryRoute()`, `getAlternativeRoutes()`.
- **F. Internal Workflow**: Axios call to Google -> Parse Polyline to GeoJSON.
- **G. Error Handling**: API timeout triggers fallback to Mapbox (if implemented).
- **H. Future Scalability**: Store popular route polylines in DB.

### 5. BatteryService
- **A. Purpose**: Calculate energy consumption curves.
- **B. Dependencies**: `WeatherService`.
- **C. Inputs**: Route segments, Vehicle efficiency.
- **D. Outputs**: kWh consumed per segment.
- **E. Public Methods**: `calculateConsumption()`.
- **F. Internal Workflow**: Apply weather modifiers to base efficiency -> Multiply by distance.
- **G. Error Handling**: Handle negative elevation (regenerative braking) bounds safely.
- **H. Future Scalability**: Integrate ML models for consumption predictions.

### 6. ChargingService
- **A. Purpose**: Discover and filter chargers.
- **B. Dependencies**: OpenChargeMap API, `ChargingStationModel`.
- **C. Inputs**: Polyline buffer polygon.
- **D. Outputs**: Array of valid chargers.
- **E. Public Methods**: `findChargersOnRoute()`, `checkLiveStatus()`.
- **F. Internal Workflow**: Spatial `$near` DB query -> Fallback to API if empty -> Filter by connector compatibility.
- **G. Error Handling**: Gracefully handle missing status fields.
- **H. Future Scalability**: Direct OCPI protocol integration.

### 7. WeatherService
- **A. Purpose**: Fetch environmental modifiers.
- **B. Dependencies**: OpenWeatherMap API, `WeatherCacheModel`.
- **C. Inputs**: Coordinates, ETA.
- **D. Outputs**: Temp, Wind, Rain metrics.
- **E. Public Methods**: `getForecastForSegment()`.
- **F. Internal Workflow**: Check `WeatherCache` -> If miss, fetch API -> Write to Cache with TTL.
- **G. Error Handling**: Timeout returns neutral weather (0 impact).
- **H. Future Scalability**: None required (TTL cache handles scale).

### 8. RAIService
- **A. Purpose**: Calculate psychological anxiety score.
- **B. Dependencies**: None (Pure Math).
- **C. Inputs**: Battery margin, gap, density.
- **D. Outputs**: Score (0-100), Category.
- **E. Public Methods**: `calculateRAI()`.
- **F. Internal Workflow**: Normalize inputs -> Apply weight matrix.
- **G. Error Handling**: NaN checks.
- **H. Future Scalability**: $O(1)$, scales infinitely.

### 9. RRSService
- **A. Purpose**: Evaluate route structural safety.
- **B. Dependencies**: `GeoUtils`.
- **C. Inputs**: Gaps, charger array.
- **D. Outputs**: Score (0-100).
- **E. Public Methods**: `calculateRRS()`.
- **F. Internal Workflow**: Identify max gap -> Apply RRS formula.
- **G. Error Handling**: Return 0 if gap > vehicle range.
- **H. Future Scalability**: $O(1)$, scales infinitely.

### 10. TourismService
- **A. Purpose**: Generate leisure itineraries during charging.
- **B. Dependencies**: Google Places API.
- **C. Inputs**: Coordinates, Dwell time, Preferences.
- **D. Outputs**: Array of POIs.
- **E. Public Methods**: `getRecommendations()`.
- **F. Internal Workflow**: Radius search -> Filter by duration -> Sort by rating.
- **G. Error Handling**: Return empty array on quota limit (do not fail trip).
- **H. Future Scalability**: Cache POIs near popular chargers.

### 11. CostService
- **A. Purpose**: Estimate total trip expenses.
- **B. Dependencies**: `ChargingStationModel`.
- **C. Inputs**: Required kWh, Route toll data.
- **D. Outputs**: Total Cost in local currency.
- **E. Public Methods**: `estimateTripCost()`.
- **F. Internal Workflow**: Multiply kWh by regional average rates + tolls.
- **G. Error Handling**: Default to national average if local rate missing.
- **H. Future Scalability**: Integrate dynamic grid pricing APIs.

### 12. PreferenceService
- **A. Purpose**: Manage user routing profiles.
- **B. Dependencies**: `UserModel`.
- **C. Inputs**: User ID, Update Payload.
- **D. Outputs**: Saved Preferences.
- **E. Public Methods**: `updatePreferences()`, `getPreferences()`.
- **F. Internal Workflow**: DB Update.
- **G. Error Handling**: Validation failures handled by Zod/Joi.
- **H. Future Scalability**: None required.

### 13. NotificationService
- **A. Purpose**: Dispatch critical alerts.
- **B. Dependencies**: WebSockets / FCM (Firebase).
- **C. Inputs**: User ID, Message.
- **D. Outputs**: Success Boolean.
- **E. Public Methods**: `sendReplanAlert()`, `sendPushNotification()`.
- **F. Internal Workflow**: Look up active WS connection -> Emit event.
- **G. Error Handling**: Ignore if user offline.
- **H. Future Scalability**: Offload to Redis Pub/Sub for multi-server WebSocket broadcasting.

### 14. ReplanningService
- **A. Purpose**: React to telemetry anomalies.
- **B. Dependencies**: `TripModel`, `NotificationService`, `AuditLogModel`.
- **C. Inputs**: Real-time SoC, Location.
- **D. Outputs**: Updated Trip.
- **E. Public Methods**: `evaluateTelemetry()`.
- **F. Internal Workflow**: Compare expected SoC -> If Delta > 5% -> Trigger Re-route -> Notify User -> Log Audit.
- **G. Error Handling**: Ensure no infinite replanning loops (cap `replan_count`).
- **H. Future Scalability**: Shift processing entirely to background workers.

### 15. AnalyticsService
- **A. Purpose**: Aggregate historical user data.
- **B. Dependencies**: `TripModel`, `TripAnalyticsModel`.
- **C. Inputs**: User ID.
- **D. Outputs**: Aggregated stats JSON.
- **E. Public Methods**: `generateDashboard()`.
- **F. Internal Workflow**: MongoDB `$match` and `$group` pipeline.
- **G. Error Handling**: Handle zero trips gracefully (return 0s).
- **H. Future Scalability**: Nightly cron jobs to pre-compute stats.

---

## 8. Architectural Diagrams (Mermaid)

### 1. Service Dependency Diagram
```mermaid
graph TD
    Trip[TripService] --> Route[RouteService]
    Trip --> Opt[OptimizationService]
    Trip --> Score[RAI & RRS Services]
    Opt --> Charge[ChargingService]
    Opt --> Bat[BatteryService]
    Bat --> Weather[WeatherService]
    Trip --> Tour[TourismService]
    Trip --> Cost[CostService]
    Replan[ReplanningService] --> Notification[NotificationService]
    Replan --> Opt
```

### 2. Backend Execution Flow
```mermaid
sequenceDiagram
    Client->>Controller: POST /plan
    Controller->>Validator: Validate Schema
    Validator->>TripService: Validated DTO
    TripService->>Services: Execute Sub-Services
    Services-->>TripService: Aggregated Trip
    TripService->>Database: save()
    TripService-->>Controller: Return JSON
    Controller-->>Client: 201 Created
```

### 3. Request Lifecycle
`Middleware (Auth)` → `Validator` → `Controller` → `Service` → `Model` → `Database` → `Service` → `Controller` → `Client`. Global Error Middleware catches any throws across the chain.

### 4. Alternative Route & Planning Flow
`RouteService` generates multiple paths (Fastest, Scenic) → `BatteryService` predicts consumption for all → `ChargingService` maps stops for all → `Scoring` evaluates RAI/RRS for all → `TripService` ranks and selects the best path based on `PreferenceService`.

### 5. Dynamic Replanning Flow
```mermaid
sequenceDiagram
    Vehicle->>TelemetryRoute: PUT Location/SoC
    TelemetryRoute->>ReplanningService: Evaluate Delta
    ReplanningService->>NotificationService: "Replan Triggered"
    ReplanningService->>OptimizationService: Re-run routing
    OptimizationService-->>ReplanningService: New Stops
    ReplanningService->>Database: Update Trip
    ReplanningService->>AuditLog: Log Replan Event
```
