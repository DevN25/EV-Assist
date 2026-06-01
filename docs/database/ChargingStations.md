# ChargingStations Collection

**SECTION A — Purpose**
Cache of external charging infrastructure to perform high-speed geospatial queries without hitting third-party rate limits.

**SECTION B — Fields**
- `_id`
- `external_api_id`
- `name`
- `operator`
- `location` (GeoJSON Point)
- `connectors` (Array of Objects: type, power_kw)
- `status` (Operational, Offline)
- `last_verified`
- `last_status_update`

**SECTION C — Data Types**
- `location`: GeoJSON Object `{ type: "Point", coordinates: [lng, lat] }`
- `connectors`: Array of Objects
- `last_verified`: Date
- `last_status_update`: Date

**SECTION D — Validation Rules**
- `location.coordinates`: Array of exactly 2 numbers [longitude, latitude].

**SECTION E — Relationships**
- Referenced by `Trips.charging_stops.station_id`.

**SECTION F — Indexes**
- `{ location: "2dsphere" }` (CRITICAL for geospatial routing).
- `{ external_api_id: 1 }` (Unique, for upserting cron jobs).

**SECTION G — Example Document**
```json
{
  "_id": "60d5ecb8b392d700153f3d44",
  "external_api_id": "OCM-12345",
  "name": "Zeon Fast Charger Hubli",
  "operator": "Zeon",
  "location": {
    "type": "Point",
    "coordinates": [75.1234, 15.3647]
  },
  "connectors": [
    { "type": "CCS2", "power_kw": 50 }
  ],
  "status": "Operational",
  "last_verified": "2024-10-01T00:00:00Z",
  "last_status_update": "2024-10-01T12:05:00Z"
}
```

**SECTION H — Query Usage**
- `$near` query to find chargers within 10km of a route polyline point.

---

### Explanations of Added Fields

**Field:** `last_status_update`
- **Future Real-Time Charger Availability:** This timestamp field tracks exactly when the charger `status` (Operational / Offline / In-Use) was last synced via OCPI/OCPP webhooks or external APIs. By checking this timestamp, the Dynamic Replanning Engine can determine if the cached status is "stale." If `last_status_update` is over a certain age (e.g., 30 minutes), the backend can enforce a real-time API fetch before confidently routing a user with high anxiety (RAI) to that specific charger as a backup.
