# FRONTEND API CONTRACT

This document serves as the absolute source of truth for the React Frontend team to interact with the EV-Assist Backend.

## BASE URL
`http://localhost:5000/api/v1`

---

## 1. Authentication
### Register
- **URL:** `/auth/register`
- **Method:** `POST`
- **Auth Required:** No
- **Request Schema:**
  ```json
  {
    "full_name": "John Doe",
    "email": "john@example.com",
    "password": "strongPassword123"
  }
  ```
- **Response Schema (201 Created):**
  ```json
  {
    "status": "success",
    "data": { "message": "User registered successfully", "user": { "id": "...", "email": "..." } }
  }
  ```

### Login
- **URL:** `/auth/login`
- **Method:** `POST`
- **Auth Required:** No
- **Request Schema:** `{ "email": "...", "password": "..." }`
- **Response Schema (200 OK):**
  ```json
  { "status": "success", "data": { "token": "eyJhbGciOiJIUzI1..." } }
  ```

---

## 2. Vehicles
### Add Vehicle
- **URL:** `/vehicles`
- **Method:** `POST`
- **Auth Required:** Yes (Bearer Token)
- **Request Schema:**
  ```json
  {
    "make": "Tesla",
    "model": "Model 3 Long Range",
    "year": 2023,
    "battery_capacity_kwh": 82,
    "base_efficiency_wh_km": 150,
    "vehicle_range_km": 576,
    "connector_types": ["CCS", "Tesla"],
    "max_fast_charge_kw": 250
  }
  ```
- **Response Schema (201 Created):** Vehicle Object

---

## 3. Trip Planning
### Generate Trip Plan
- **URL:** `/trips/plan`
- **Method:** `POST`
- **Auth Required:** Yes (Bearer Token)
- **Request Schema:**
  ```json
  {
    "vehicle_id": "60d5ecb8b392d700153...",
    "origin": { "lat": 37.7749, "lng": -122.4194 },
    "destination": { "lat": 34.0522, "lng": -118.2437 },
    "current_soc": 80,
    "trip_mode": "COMMUTE"
  }
  ```
- **Response Schema (201 Created):**
  ```json
  {
    "status": "success",
    "data": {
      "route": { ... },
      "energy_required_kwh": 65.4,
      "recommended_chargers": [ ... ],
      "estimated_cost": 29.43,
      "tourism_recommendations": [ ... ],
      "rai_score": 12,
      "rrs_score": 95
    }
  }
  ```
