# WeatherCache Collection

**SECTION A — Purpose**
Temporarily store OpenWeatherMap forecast data for specific geohashes/coordinates to prevent duplicate external API calls for multiple users traveling through the same region.

**SECTION B — Fields**
- `_id`
- `geohash_prefix` (or coordinate block)
- `timestamp_block` (Hour of forecast)
- `temperature_c`
- `wind_speed_kmh`
- `precipitation_mm`
- `expireAt`

**SECTION C — Data Types**
- `expireAt`: Date (used for TTL).
- `temperature_c`, `wind_speed_kmh`, `precipitation_mm`: Number.

**SECTION D — Validation Rules**
- `expireAt`: Must be a valid Date object in the future.

**SECTION E — Relationships**
- None directly. Looked up dynamically by the `WeatherService`.

**SECTION F — Indexes**
- `{ expireAt: 1 }` (TTL Index - MongoDB will auto-delete expired docs).
- `{ geohash_prefix: 1, timestamp_block: 1 }` (Compound index for fast cache hits).

**SECTION G — Example Document**
```json
{
  "_id": "60d5ecb8b392d700153f3e55",
  "geohash_prefix": "tdr1",
  "timestamp_block": "2024-10-01T14:00:00Z",
  "temperature_c": -2.5,
  "wind_speed_kmh": 15,
  "precipitation_mm": 0,
  "expireAt": "2024-10-02T14:00:00Z"
}
```

**SECTION H — Query Usage**
- `db.weathercache.findOne({ geohash_prefix: "tdr1", timestamp_block: expected_eta })`
