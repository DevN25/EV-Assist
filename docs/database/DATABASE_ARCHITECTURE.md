# EV-Assist MongoDB Database Architecture

## 1. Database Architecture Overview
The EV-Assist database architecture is designed for a highly concurrent, geographically aware, read-heavy MERN application. MongoDB Atlas is chosen due to its flexible document schema, which perfectly fits dynamic API responses (OpenChargeMap, Google Places), and its native geospatial indexing required for finding chargers along route polylines.

## 2. Collection Design
- **Users**: Core authentication and preference storage.
- **Vehicles**: Catalog of EV technical specifications (can be user-owned or global).
- **Trips**: The central orchestrator collection, storing routes, scoring (RAI/RRS), and embedded planned stops.
- **ChargingStations**: Geospatially indexed cache of charging infrastructure to reduce external API costs.
- **WeatherCache**: TTL-indexed temporary storage for segment weather forecasts.
- **TourismRecommendations**: Curated leisure activities associated with charging hubs.
- **TripAnalytics**: Aggregated metrics for user dashboard generation.
- **AuditLog**: Immutable ledger for critical system events, replanning triggers, and security actions.

## 3. Relationships
- **One-to-Many**: `User` (1) to `Trips` (N).
- **One-to-Many**: `User` (1) to `Vehicles` (N) (User's garage).
- **Many-to-Many (Referenced)**: `Trips` reference multiple `ChargingStations`.
- **Embedded**: Travel POIs are often embedded directly into the `Trips.stops` subdocument for fast read access during active navigation.

## 4. Mongoose Schema Specifications
All schemas will utilize Mongoose strict mode, with `timestamps: true` to auto-manage `createdAt` and `updatedAt`. Complex schemas (like Trips) will utilize Subdocuments for clean validation of `stops`.

## 5. Validation Rules
Mongoose built-in validators (`required`, `min`, `max`, `enum`, `match`) are utilized heavily. Custom validators will be written for validating GeoJSON structures to ensure `[longitude, latitude]` bounds are correct (-180 to 180, -90 to 90).

## 6. Required Indexes
- **Single Field Indexes:** `user_id` on Trips, `email` on Users (unique).
- **Compound Indexes:** `{ user_id: 1, status: 1 }` on Trips for fast active-trip lookups.
- **TTL Indexes:** `expireAt` on WeatherCache (auto-delete after 24 hours).

## 7. Geospatial Indexes
- `2dsphere` index is absolutely critical on `ChargingStations.location` and `TourismRecommendations.location` to enable `$near` and `$geoWithin` queries.

## 8. Sample Documents
(Detailed inside individual collection files).

## 9. Query Patterns
- **Active Navigation:** `db.trips.findOne({ user_id: X, status: "ACTIVE" })`
- **Charger Discovery:** `db.chargingstations.find({ location: { $near: { $geometry: { type: "Point", coordinates: [lng, lat] }, $maxDistance: 50000 } } })`

## 10. Aggregation Pipelines
- **User Dashboard:** `$match` (user's completed trips) -> `$group` (sum total_distance, average RAI score, sum cost) -> `$project`.

## 11. Performance Optimization Strategy
- **Caching:** Weather and OpenChargeMap data are heavily cached to prevent third-party rate limits.
- **Embedding vs Referencing:** `ChargingStops` are embedded within the `Trip` document so the frontend can render the entire itinerary with a single DB read.

## 12. Database Security Considerations
- **Field Level Encryption:** Passwords hashed with bcrypt.
- **Access Control:** MongoDB Atlas Network Peering to only allow traffic from backend IPs. Least-privilege database user created specifically for the Node.js app.

---

## Complete ER Diagram (Mermaid)
```mermaid
erDiagram
    USERS ||--o{ TRIPS : plans
    USERS ||--|{ VEHICLES : owns
    TRIPS }o--o{ CHARGING_STATIONS : stops_at
    TRIPS ||--o{ TOURISM_RECOMMENDATIONS : includes
    USERS ||--o{ TRIP_ANALYTICS : generates
    WEATHER_CACHE ||--o{ TRIPS : influences
    USERS ||--o{ AUDIT_LOG : triggers
    TRIPS ||--o{ AUDIT_LOG : logs
```

## Collection Relationship Diagram
```mermaid
graph TD
    User(Users) -->|1:N| Trip(Trips)
    User -->|1:N| Vehicle(Vehicles)
    Trip -->|References| Station(ChargingStations)
    Trip -->|Embeds or References| Tourism(TourismRecommendations)
    Trip -->|Aggregated Into| Analytics(TripAnalytics)
```

## Data Access Patterns
- **Write-Heavy:** `Trips` (telemetry updates, RAI recalculations during drive).
- **Read-Heavy:** `Vehicles` (catalog reads), `ChargingStations` (spatial searches).
- **Ephemeral:** `WeatherCache` (write once, read many for 24 hours, auto-delete).

## Read/Write Flow Analysis
1. User plans trip: 1 Write to `Trips`, multiple Reads to `ChargingStations` and `Vehicles`.
2. Active Navigation: Constant Writes to `Trips.current_rai_score` and `Trips.telemetry` array.

## Database Scaling Strategy
- Implement read replicas for heavy spatial queries (`$near`) if the primary node CPU hits >70%.
- Shard the `Trips` collection by `user_id` hashed key if data growth exceeds single-node capacity (likely future phase, not required for initial launch).
