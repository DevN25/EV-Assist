# TourismRecommendations Collection

**SECTION A — Purpose**
Cache frequently suggested POIs from Google Places API around major charging hubs to reduce API costs.

**SECTION B — Fields**
- `_id`
- `place_id` (Google Place ID)
- `name`
- `category` (food, lodging, attraction)
- `location` (GeoJSON Point)
- `rating`
- `estimated_duration_mins`
- `cost_level` (LOW, MEDIUM, HIGH)
- `family_friendly`

**SECTION C — Data Types**
- `location`: GeoJSON Object
- `rating`, `estimated_duration_mins`: Number
- `cost_level`: String
- `family_friendly`: Boolean

**SECTION D — Validation Rules**
- `category`: Enum (food, lodging, attraction).
- `cost_level`: Enum (LOW, MEDIUM, HIGH).
- `location`: Valid GeoJSON structure.

**SECTION E — Relationships**
- Copied/Embedded into `Trips.charging_stops.tourism_recommendations` upon trip creation.

**SECTION F — Indexes**
- `{ location: "2dsphere" }` (For proximity searches to chargers).
- `{ place_id: 1 }` (Unique).

**SECTION G — Example Document**
```json
{
  "_id": "60d5ecb8b392d700153f3f66",
  "place_id": "ChIJN1t_tDeuEmsRUsoyG83frY4",
  "name": "Historical Fort",
  "category": "attraction",
  "location": {
    "type": "Point",
    "coordinates": [75.1200, 15.3600]
  },
  "rating": 4.8,
  "estimated_duration_mins": 60,
  "cost_level": "LOW",
  "family_friendly": true
}
```

**SECTION H — Query Usage**
- `$near` query to find POIs within 2000m of a selected `ChargingStation`.

---

### Explanations of Added Fields

**Fields:** `cost_level` and `family_friendly`
- **Improving Recommendation Quality:** These fields allow the EV Tourism Planner to perform highly granular, personalized filtering rather than simply returning the closest restaurant. A user traveling with children can strictly request `family_friendly` stops (filtering out bars or unsafe terrain). Likewise, users on a budget can filter for `LOW` or `MEDIUM` cost levels. By integrating subjective parameters into the recommendation engine, the app transforms from a simple utility into a premium lifestyle travel planner.
