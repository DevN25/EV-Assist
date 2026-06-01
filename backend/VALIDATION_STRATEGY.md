# EV-Assist Validation Strategy

## 1. Validation Philosophy
EV-Assist strictly enforces "Fail-Fast" request validation. By rejecting malformed data before it reaches the Controller or Service layers, we protect our core algorithms (RAI, RRS, Battery Math) from edge-case crashes (e.g., negative battery inputs) and reduce unnecessary database lookups. **Zod** is the exclusive validation library due to its TypeScript compatibility, immutability, and clean synchronous/asynchronous parsing syntax.

## 2. Route-to-Validator Mapping
| Route | Method | Zod Schema |
| :--- | :---: | :--- |
| `/api/v1/auth/register` | POST | `registerValidation` |
| `/api/v1/auth/login` | POST | `loginValidation` |
| `/api/v1/trips/plan` | POST | `tripPlanningValidation` |
| `/api/v1/trips/:id/telemetry` | PUT | `telemetryUpdateValidation` |
| `/api/v1/vehicles` | POST | `vehicleCreationValidation` |
| `/api/v1/analytics/dashboard` | GET | `dashboardQueryValidation` |

## 3. Reusable Schema Strategy
To maintain DRY principles, reusable primitives are stored in `/src/validators/shared/index.js`:
- `coordinateSchema`: Stricly validates GeoJSON format `[longitude, latitude]` with proper bounds (-180/180, -90/90).
- `batterySchema`: Enforces standard 0-100% boundary.
- `paginationSchema`: Automatically converts string query params into numbers with defaults (page 1, limit 10).

## 4. Error Response Format
Validation failures are caught by the `validateRequest.js` middleware and immediately returned as a `400 Bad Request`.
```json
{
  "status": "error",
  "message": "Request Validation Failed",
  "errors": [
    {
      "path": "body.current_soc",
      "message": "Battery percentage cannot exceed 100"
    }
  ]
}
```

## 5. Validation Test Cases (For Phase 4)
- **Telemetry Rejection:** Submit `current_soc: 105` or `current_location: [500, 90]`. Expect 400.
- **Trip Planning Missing ID:** Submit payload missing `vehicle_id` or passing an invalid ObjectId string. Expect 400.
- **Pagination Defaults:** Send GET `/analytics` with no query parameters. Ensure `timeframe=30d` defaults correctly via Zod `.default()`.
