# REQUEST/RESPONSE CATALOG

A standardized mapping of how the HTTP endpoints map to the Orchestrators.

## 1. POST `/api/v1/trips/plan`
- **Validation Schema:** `tripPlanningValidation` (Zod)
- **Controller Method:** `TripController.createTripPlan`
- **Orchestrator Invoked:** `TripOrchestrator.generateTripPlan()`
- **Request Payload:**
```json
{
  "vehicle_id": "60d5ecb8b392d700153...",
  "origin": "San Francisco, CA",
  "destination": "Los Angeles, CA",
  "current_soc": 80,
  "trip_mode": "COMMUTE"
}
```
- **Expected Response (201 Created):**
```json
{
  "status": "success",
  "data": {
    "route": { ... },
    "energy_required_kwh": 65.4,
    "recommended_chargers": [ ... ],
    "rai_score": 12,
    "rrs_score": 95
  }
}
```

## 2. PUT `/api/v1/trips/:id/replan`
- **Validation Schema:** `telemetryUpdateValidation` (Zod)
- **Controller Method:** `TripController.replanTrip`
- **Orchestrator Invoked:** `ReplanningOrchestrator.recalculateRoute()`
- **Request Payload:**
```json
{
  "current_location": [-122.4194, 37.7749],
  "current_soc": 15,
  "destination": "Los Angeles, CA"
}
```
- **Expected Response (200 OK):**
```json
{
  "status": "success",
  "data": {
    "status": "UPDATED",
    "route": { ... },
    "emergency_chargers": [ ... ]
  }
}
```

## 3. GET `/api/v1/analytics/dashboard?timeframe=30d`
- **Validation Schema:** `dashboardQueryValidation` (Zod)
- **Controller Method:** `AnalyticsController.getDashboardSummary`
- **Orchestrator Invoked:** `AnalyticsOrchestrator.generateDashboardStats()`
- **Expected Response (200 OK):**
```json
{
  "status": "success",
  "data": {
    "total_trips": 1420,
    "average_rai": 22.4,
    "average_rrs": 89.1,
    "timeframe": "30d"
  }
}
```
