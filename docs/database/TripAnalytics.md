# TripAnalytics Collection

**SECTION A — Purpose**
Store pre-aggregated user statistics to populate the user dashboard without having to run heavy MapReduce/Aggregation pipelines on the `Trips` collection on every login.

**SECTION B — Fields**
- `_id`
- `user_id`
- `total_trips_completed`
- `total_distance_driven_km`
- `total_energy_consumed_kwh`
- `average_rai_score`
- `last_recalculated`

**SECTION C — Data Types**
- `user_id`: ObjectId
- All metrics: Number
- `last_recalculated`: Date

**SECTION D — Validation Rules**
- Metrics must be >= 0.

**SECTION E — Relationships**
- 1:1 with `Users` collection.

**SECTION F — Indexes**
- `{ user_id: 1 }` (Unique).

**SECTION G — Example Document**
```json
{
  "_id": "60d5ecb8b392d700153f4a77",
  "user_id": "60d5ecb8b392d700153f3a11",
  "total_trips_completed": 15,
  "total_distance_driven_km": 4500,
  "total_energy_consumed_kwh": 700,
  "average_rai_score": 42.5,
  "last_recalculated": "2024-10-01T15:00:00Z"
}
```

**SECTION H — Query Usage**
- `db.tripanalytics.findOne({ user_id: req.user._id })` fetched immediately upon Dashboard load. Updated asynchronously via background cron job or event hook when a Trip status changes to COMPLETED.
