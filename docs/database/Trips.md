# Trips Collection

**SECTION A — Purpose**
Central orchestrator collection storing the full itinerary, dynamic risk metrics, and route polyline.

**SECTION B — Fields**
- `_id`
- `user_id`
- `vehicle_id`
- `origin`, `destination` (Text names)
- `route_polyline` (String - Encoded Google Polyline)
- `total_distance_km`
- `rrs_score`
- `current_rai_score`
- `trip_mode` (COMMUTE, TOURISM, BUSINESS)
- `replan_count`
- `status` (ACTIVE, COMPLETED, CANCELLED, REPLANNING)
- `charging_stops` (Array of subdocuments)

**SECTION C — Data Types**
- `user_id`, `vehicle_id`: ObjectId
- `rrs_score`, `current_rai_score`, `total_distance_km`: Number
- `replan_count`: Number
- `trip_mode`: String
- `charging_stops`: Array

**SECTION D — Validation Rules**
- `status`: Enum (ACTIVE, COMPLETED, CANCELLED, REPLANNING)
- `trip_mode`: Enum (COMMUTE, TOURISM, BUSINESS)
- `rrs_score`, `current_rai_score`: Min 0, Max 100.
- `replan_count`: Min 0.

**SECTION E — Relationships**
- N:1 with `Users`
- N:1 with `Vehicles`
- Embeds stops; Stops reference `ChargingStations`.

**SECTION F — Indexes**
- `{ user_id: 1, status: 1 }` (Querying active trips)
- `{ createdAt: -1 }` (Sorting history)

**SECTION G — Example Document**
```json
{
  "_id": "60d5ecb8b392d700153f3c33",
  "user_id": "60d5ecb8b392d700153f3a11",
  "vehicle_id": "60d5ecb8b392d700153f3b22",
  "origin": "Bangalore",
  "destination": "Goa",
  "route_polyline": "u{~...}",
  "total_distance_km": 580,
  "rrs_score": 85,
  "current_rai_score": 32,
  "trip_mode": "TOURISM",
  "replan_count": 1,
  "status": "ACTIVE",
  "charging_stops": [
    {
      "station_id": "60d5ecb8b392d700153f3d44",
      "arrival_battery_pct": 18,
      "charge_duration_mins": 45,
      "tourism_recommendations": [
        { "name": "Kamat Upachar", "type": "food", "distance_m": 200 }
      ]
    }
  ],
  "createdAt": "2024-10-01T12:00:00Z"
}
```

**SECTION H — Query Usage**
- `db.trips.updateOne({_id: X}, {$set: {current_rai_score: 45}})` (During telemetry updates).

---

### Explanations of Added Fields

**Field:** `trip_mode`
- **EV Tourism Planner:** The Tourism Engine uses this field as a primary trigger. If `trip_mode` is "COMMUTE" or "BUSINESS", the routing engine prioritizes fast chargers directly on the highway. If set to "TOURISM", the engine actively searches for scenic routes and matches charging stops with curated leisure POIs.

**Field:** `replan_count`
- **Dynamic Trip Replanning Engine:** Tracks how many times the engine had to intervene during a trip due to anomalies (like traffic or faster battery drain). If `replan_count` exceeds a safety threshold (e.g., >3), it signals extreme route instability to the system.
- **Analytics Dashboard:** Allows the user to filter their trip history (e.g., distinguishing miles driven for Business vs Leisure). For developers, analyzing average `replan_count` across users helps identify systemic issues in battery prediction algorithms.
