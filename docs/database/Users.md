# Users Collection

**SECTION A — Purpose**
Store user authentication credentials, profiles, and app preferences.

**SECTION B — Fields**
- `_id`
- `email`
- `password_hash`
- `full_name`
- `saved_vehicles` (Array of Vehicle References)
- `preferences` (Object: max_anxiety_tolerance, preferred_poi_types)
- `createdAt`, `updatedAt`

**SECTION C — Data Types**
- `email`: String
- `password_hash`: String
- `saved_vehicles`: Array of ObjectId
- `preferences`: Nested Object

**SECTION D — Validation Rules**
- `email`: Must be unique, match standard email regex.
- `full_name`: Required, Min 2 chars.

**SECTION E — Relationships**
- 1:N with Vehicles (via `saved_vehicles`).
- 1:N with Trips (Trips store `user_id`).

**SECTION F — Indexes**
- `{ email: 1 }` (Unique)

**SECTION G — Example Document**
```json
{
  "_id": "60d5ecb8b392d700153f3a11",
  "email": "driver@evassist.com",
  "password_hash": "$2b$10$X...",
  "full_name": "Jane Doe",
  "saved_vehicles": ["60d5ecb8b392d700153f3b22"],
  "preferences": {
    "max_anxiety_tolerance": 60,
    "preferred_poi_types": ["food", "rest_stop"]
  },
  "createdAt": "2024-10-01T12:00:00Z"
}
```

**SECTION H — Query Usage**
- `db.users.findOne({ email: req.body.email })` (Login Auth)
