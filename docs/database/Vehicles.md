# Vehicles Collection

**SECTION A — Purpose**
Catalog of technical specifications for EVs needed for battery prediction calculations.

**SECTION B — Fields**
- `_id`
- `make`
- `model`
- `year`
- `battery_capacity_kwh`
- `base_efficiency_wh_km`
- `vehicle_range_km`
- `connector_types`
- `max_fast_charge_kw`

**SECTION C — Data Types**
- `make`, `model`: String
- `year`, `battery_capacity_kwh`, `base_efficiency_wh_km`, `vehicle_range_km`, `max_fast_charge_kw`: Number
- `connector_types`: Array of Strings (e.g., ["CCS2", "Type2"])

**SECTION D — Validation Rules**
- `battery_capacity_kwh`: Required, > 0
- `vehicle_range_km`: Required, > 0
- `connector_types`: Enum restricted (CCS1, CCS2, CHAdeMO, Tesla, Type2).

**SECTION E — Relationships**
- Referenced by `Users` and `Trips`.

**SECTION F — Indexes**
- `{ make: 1, model: 1 }` (Compound, useful for search)

**SECTION G — Example Document**
```json
{
  "_id": "60d5ecb8b392d700153f3b22",
  "make": "Tesla",
  "model": "Model 3 Long Range",
  "year": 2023,
  "battery_capacity_kwh": 75,
  "base_efficiency_wh_km": 150,
  "vehicle_range_km": 576,
  "connector_types": ["CCS2"],
  "max_fast_charge_kw": 250
}
```

**SECTION H — Query Usage**
- `db.vehicles.find({ make: "Tesla" })` (Dropdown population)
- Fetched by orchestrator to compute battery drop.

---

### Explanations of Added Fields

**Field:** `vehicle_range_km`

- **Battery Prediction Module:** Serves as the theoretical max ceiling. If predicted distance exceeds this without charging, the trip immediately fails preliminary checks.
- **Range Anxiety Index (RAI):** Used to normalize the psychological impact of the distance to the next charger. A 100km gap causes higher anxiety in a car with 200km range vs a car with 600km range.
- **Route Reliability Score (RRS):** Acts as the primary denominator for determining if the maximum gap between chargers is structurally safe. The RRS formula heavily penalizes routes where the maximum gap exceeds `vehicle_range_km * 0.8`.
