# Database Seeding Strategy

To enable end-to-end testing of the algorithms without external APIs blocking development, a database seeder (`seed.js`) must be constructed in Phase 2C.3 (Utility Layer).

## 1. Required Seed Data
The database requires robust Mock data to simulate an active user base, a catalog of vehicles, and static testing chargers. 

## 2. Sample EVs (Vehicle Collection)
The catalog should be primed with EVs ranging from low to high capabilities to test range algorithms:
- **Tesla Model 3 Long Range:** Range: 576km, Capacity: 75kWh, Fast Charge: 250kW. (Excellent RRS expected).
- **Tata Nexon EV (Base):** Range: 312km, Capacity: 30.2kWh, Fast Charge: 30kW. (High RAI expected on long trips).
- **Hyundai Ioniq 5:** Range: 480km, Capacity: 72.6kWh, Fast Charge: 350kW.

## 3. Sample Charging Stations
Test stations plotted along a fixed corridor (e.g., Bangalore to Goa, or New York to Boston):
- `Zeon Fast Hubli`: [75.1234, 15.3647], 50kW CCS2, Status: Operational.
- `Ather Grid Belgaum`: [74.5200, 15.8500], 30kW, Status: In-Use (For testing replanning).
- `Tata Power Dharwad`: [75.0000, 15.4500], 25kW, Status: Offline.

## 4. Development Test Users
- `test_commuter@evassist.com` (Preference: High tolerance, minimal tourism).
- `test_family@evassist.com` (Preference: Low anxiety tolerance, family-friendly POIs).

## 5. Data Generation Strategy
1. Construct JSON files in `/backend/src/data/`.
2. Write a `seed.js` script that uses `mongoose.connect()`.
3. The script deletes existing data (`Model.deleteMany()`).
4. Iterates over JSON arrays calling `Model.create()`.
5. Connects relations by matching the newly created `_id`s in memory before saving dependent documents.
