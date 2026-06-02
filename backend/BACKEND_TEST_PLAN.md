# BACKEND TEST PLAN

## 1. Startup Tests
- **Test:** Run `node src/server.js` without `.env`.
  - **Expected:** Crash immediately with Zod validation error.
- **Test:** Run with valid `.env` but bad `MONGO_URI`.
  - **Expected:** Fatal error, process exits.
- **Test:** Run with fully valid `.env`.
  - **Expected:** "🚀 EV-Assist backend running..." log output.

## 2. Route & Controller Tests
- **Test:** `POST /api/v1/auth/register` (Missing email payload).
  - **Expected:** 400 Bad Request caught by Zod `validateRequest` Middleware.
- **Test:** `POST /api/v1/trips/plan` (No Bearer token).
  - **Expected:** 401 Unauthorized caught by `authMiddleware`.
- **Test:** `POST /api/v1/trips/plan` (Valid payload).
  - **Expected:** 201 Created returning the massive Trip generation JSON payload.

## 3. Service & Integration Tests
- **Test:** WeatherService Cache Hit (Query same coordinates twice).
  - **Expected:** Second query triggers `WeatherCache.findOne()` and returns <10ms without hitting OpenWeatherMap API.
- **Test:** RouteService Failure (Revoke Google Maps API key).
  - **Expected:** `ExternalAPIError` bubbles up to `TripOrchestrator`, gets caught, and returns 500 to user without leaking the API key via `errorHandler`.

## 4. Algorithm Tests (Unit Tests)
These should be tested using Jest in isolation:
- **Test:** `BatteryPredictionAlgorithm` (-20C temp).
  - **Expected:** Penalty multiplier increases energy consumption relative to a baseline 25C run.
- **Test:** `RangeAnxietyAlgorithm` (-5% SOC margin).
  - **Expected:** Score immediately returns `100` (Max Anxiety / Impossible Route).
- **Test:** `ChargingRecommendationAlgorithm` (offline station).
  - **Expected:** Offline station drops to the bottom of the recommended array.
