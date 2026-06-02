# CORE SERVICES REPORT (Phase 2C.5)

## 1. Service Responsibilities
The `/src/services/` layer acts as the **Brain Orchestrator** of EV-Assist. It glues together external API clients, algorithms, and databases, strictly avoiding duplication of business math or direct HTTP calls.
- **RouteService:** Fetches routes via Maps Client, extracts primary/alternative arrays.
- **BatteryService:** Passes topography and weather to the Battery Algorithm.
- **WeatherService:** Manages TTL cache in MongoDB. Falls back to OpenWeatherMap API on cache miss.
- **ChargingService:** Retrieves live corridor chargers and passes them to the Recommendation algorithm.
- **CostService:** Simply orchestrates cost algorithms.
- **TourismService:** Retrieves local POIs around a charging station, formats data, and algorithms filter the best matches for the dwell time.
- **RAIService & RRSService:** Prepare structured payloads to feed into the isolated scoring equations.

## 2. Strict Architectural Rules Enforced
- **Zero Math:** You will not find a single `*` or `/` calculating battery drain or score normalization in these files.
- **Zero HTTP:** You will not find `axios` or API keys. Everything goes through `Integrations`.
- **Zero Raw Secrets:** `process.env` is never accessed.

## 3. Dependency & Usage Maps
- **Algorithms Map:**
  - `BatteryService` -> `predictConsumption()`
  - `CostService` -> `estimateCost()`
  - `TourismService` -> `scoreTourismPOIs()`
  - `ChargingService` -> `rankStations()`
  - `RAIService` -> `calculateRAI()`
  - `RRSService` -> `calculateRRS()`
- **API Map:**
  - `RouteService` -> `GoogleMapsClient`
  - `TourismService` -> `GooglePlacesClient`
  - `WeatherService` -> `OpenWeatherClient`
  - `ChargingService` -> `OpenChargeMapClient`
- **Database Map:**
  - `WeatherService` -> reads/writes `WeatherCache` (Mongoose Model)
  - `ChargingService` -> reads `ChargingStation` (Mongoose Model)

## 4. Error Handling Strategy
Every service method is wrapped in a `try/catch` block. When an underlying client or algorithm throws, the Service catches it, logs it centrally using `Logger.logError()`, and then safely re-throws it to the Controller layer above.

## 5. Testing Recommendations
Because of this strict modularity, mocking is incredibly simple for Unit Tests:
- To test `RouteService`, simply mock `GoogleMapsClient`.
- To test `WeatherService`, mock the Mongoose `WeatherCache.findOne()` method to verify the DB vs API logic tree.
