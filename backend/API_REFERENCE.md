# EV-Assist API Reference

## Authentication Endpoints

### 1. POST `/api/v1/auth/register`
- **Auth Required:** No
- **Validation:** `registerValidation` (Email, Password >= 8 chars, Full Name >= 2 chars)
- **Response:** 201 Created (User Object)

### 2. POST `/api/v1/auth/login`
- **Auth Required:** No
- **Validation:** `loginValidation` (Email, Password)
- **Response:** 200 OK (JWT Token)

### 3. GET `/api/v1/auth/profile`
- **Auth Required:** Yes (Bearer Token)
- **Validation:** None
- **Response:** 200 OK (User Profile)

---

## Trip Planning Endpoints

### 4. POST `/api/v1/trips/plan`
- **Auth Required:** Yes
- **Validation:** `tripPlanningValidation`
  - Requires: `vehicle_id` (ObjectId), `origin`, `destination`, `current_soc` (0-100), `trip_mode` (COMMUTE/TOURISM/BUSINESS).
- **Response:** 201 Created (End-to-End Route Polyline, Suggested Chargers, RAI/RRS Scores, Cost).

### 5. PUT `/api/v1/trips/:id/replan`
- **Auth Required:** Yes
- **Validation:** `telemetryUpdateValidation`
  - Requires: `current_location` ([lng, lat]), `current_soc` (0-100).
- **Response:** 200 OK (Updated Route, Emergency Chargers if necessary).

### 6. GET `/api/v1/trips/:id`
- **Auth Required:** Yes
- **Validation:** None
- **Response:** 200 OK (Saved Trip Details).

---

## Vehicle Management Endpoints

### 7. POST `/api/v1/vehicles`
- **Auth Required:** Yes
- **Validation:** `vehicleCreationValidation`
  - Requires: `make`, `model`, `year`, `battery_capacity_kwh`, `base_efficiency_wh_km`, `vehicle_range_km`, `connector_types`, `max_fast_charge_kw`.
- **Response:** 201 Created.

### 8. GET/PUT `/api/v1/vehicles/:id`
- **Auth Required:** Yes
- **Response:** 200 OK.

---

## Analytics Endpoints

### 9. GET `/api/v1/analytics/dashboard`
- **Auth Required:** Yes
- **Validation:** `dashboardQueryValidation` (`timeframe` query param: 7d/30d/90d/all)
- **Response:** 200 OK (Aggregated App Usage Statistics).
