# EV-Assist API Integration Report

## 1. API Responsibilities
- **GoogleMapsClient:** Generates the primary routing polyline, provides distance matrix and ETA estimations, and supports alternative route derivation.
- **GooglePlacesClient:** Identifies nearby food, lodging, and leisure POIs specifically tailored for long charging dwell times.
- **OpenWeatherClient:** Retrieves granular current and forecast temperature/precipitation metrics to accurately modify EV battery efficiency logic.
- **OpenChargeMapClient:** Executes lookup of operational charging stations bounded by the route corridor polygon.

## 2. Request Flow
All integration clients follow an identical, stateless pipeline:
`Service Method` -> `[Request Payload]` -> `[Axios + axios-retry]` -> `External API` -> `[Transform/JSON Parse]` -> `Return Data Object`
*(Note: No business logic, filtering, or database interactions occur in this layer).*

## 3. Dependency Mapping
- `integrations/googleMaps` -> Extracted into `RouteService`.
- `integrations/googlePlaces` -> Extracted into `TourismService`.
- `integrations/openWeather` -> Extracted into `WeatherService`.
- `integrations/openChargeMap` -> Extracted into `ChargingService`.

## 4. Error Handling Strategy
- All caught `axios` exceptions are piped into the centralized `Logger` (`logError()`).
- The native error is suppressed, and a sanitized custom `ExternalAPIError` (from `ErrorFactory`) is thrown up to the calling Service to prevent leaking raw API keys or internal stack traces to the client.

## 5. Retry & Timeout Strategy
- Integrated `axios-retry` natively onto the `axios.create()` instances.
- Utilizes **Exponential Backoff** delay routing to prevent rate-limit bans during traffic spikes.
- **Google Maps / Places:** 5000ms timeout, 2-3 retries.
- **OpenChargeMap:** 8000ms timeout (slower DB query on their end), 3 retries.
- **OpenWeather:** 3000ms timeout, 2 retries.

## 6. Rate Limit & Failure Recovery Strategy
- If an API completely fails (e.g., retries exhausted, timeout hit), the `ExternalAPIError` bubbles to the Global Error Handler. The frontend gracefully informs the user (e.g., "Real-time weather unavailable, falling back to base battery estimations").
