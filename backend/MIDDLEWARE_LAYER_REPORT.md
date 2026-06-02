# MIDDLEWARE LAYER REPORT (Phase 2C.7.5)

## 1. Middleware Responsibilities
The `src/middleware/` layer acts as the cross-cutting gatekeeper for all Express HTTP requests. It intercepts traffic before it reaches controllers and catches errors after controllers crash.
- **authMiddleware:** Extracts JWTs, verifies authenticity, and attaches the payload to `req.user`. Blocks unauthenticated traffic with 401 AppErrors.
- **errorHandler:** The universal catch basin. Captures all `next(error)` calls, logs the secure stack trace, and translates the error into a sanitized `ResponseFormatter.errorResponse`.
- **notFoundHandler:** Captures any request to an undefined route and converts it into a clean 404 AppError.
- **requestLogger:** Attaches a timer to the request lifecycle and logs the final status code, IP, and duration when `res.on('finish')` fires.

## 2. Request Lifecycle
`Client Request` -> `requestLogger` -> `authMiddleware` -> `validateRequest (Zod)` -> `Controller` -> `Orchestrator` -> `Service` -> `JSON Response`

## 3. Error Propagation Flow
If an error occurs anywhere deep in the stack (e.g., an OpenWeather API timeout in the `WeatherService`):
1. `WeatherService` logs and throws `ExternalAPIError`.
2. `TripOrchestrator` catches it and throws `AppError('ORCHESTRATOR_ERROR')`.
3. `TripController` catches it and calls `next(error)`.
4. `errorHandler` intercepts `next(error)`, formats it via `ResponseFormatter`, and sends `500 Internal Server Error` to the client. The raw stack trace never leaves the server.

## 4. Security Considerations
- The `errorHandler` strictly prevents raw Database or API trace logs from bleeding into the client HTTP response payload.
- `authMiddleware` enforces zero-trust boundaries on protected routes.
