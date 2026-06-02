# CONTROLLER LAYER REPORT (Phase 2C.7)

## 1. Controller Responsibilities
The `src/controllers/` layer exists strictly to interface with the Express HTTP request/response cycle. It acts as the outermost shell of the application.
- **Extracts:** Pulls data from `req.body`, `req.params`, and `req.query`.
- **Invokes:** Calls the underlying Orchestrators to execute the heavy lifting.
- **Formats:** Wraps the Orchestrator output inside the standardized `ResponseFormatter` utility (`successResponse()`).
- **Deflects:** Passes any thrown exceptions securely to the global error-handling middleware (`next(error)`).

## 2. Request Lifecycle
1. **Client HTTP Request** (`POST /api/v1/trips/plan`)
2. **Validation Middleware** (`validateRequest(tripPlanningValidation)`) -> Blocks malformed requests here.
3. **Controller Method** (`TripController.createTripPlan(req, res, next)`) -> Extracts sanitized `req.body`.
4. **Orchestrator Call** (`TripOrchestrator.generateTripPlan(payload)`) -> The actual workflow runs.
5. **JSON Response** (`successResponse(res, tripPlan, 201)`) -> Standardized success format sent back.

## 3. Strict Architectural Rules Enforced
- **Zero DB Logic:** You will not find `Model.find()` or `Model.create()` inside the controllers.
- **Zero Business Math:** Controllers only move JSON objects around.
- **Zero External API Calls:** No Axios logic here.

## 4. Error Handling Flow
Every controller wraps its logic in a `try/catch` block. 
```javascript
catch (error) {
  next(error);
}
```
Because the Orchestrator layer has already wrapped external failures in structured `AppError` instances, the Controller can blindly forward it to `next(error)`. The centralized Express error middleware will handle formatting it into the standard JSON error payload for the user.

## 5. Security Considerations
Because Controllers are "Thin", the attack surface is reduced. Inputs are sanitized before they enter the Controller by Zod, and errors are sanitized before they leave by the `next()` handler. No stack traces or SQL injection vulnerabilities can occur inside this layer.
