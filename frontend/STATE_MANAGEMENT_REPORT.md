# STATE MANAGEMENT REPORT (Phase 3C)

## 1. Store Architecture
We have successfully implemented the Global State layer using `Zustand`. By avoiding Redux, we completely bypassed boilerplate mapping, action dispatching, and heavy reducers.

### Store Responsibilities
- **`useAuthStore`**: Controls the authentication session (`user`, `isAuthenticated`, `isLoading`). Handles login, registration, and logout. Automatically mounts and verifies the JWT via `checkSession()` on app load.
- **`usePreferenceStore`**: Controls the **Smart Preference Memory**. Automatically hydrates on login. Handles adding/removing favorite destinations and modifying EV settings.
- **`useUserStore`**: Secondary decoupled store for complex profile updates.
- **`useVehicleStore`**: Controls the user's "Garage". Maintains the list of saved vehicles and designates the `activeVehicleId`.
- **`useTripStore`**: Holds the `currentTripPayload` (Origin, Destination, Target SOC) and the incredibly massive `routeResults` JSON returned by the Orchestrator layer.
- **`useAnalyticsStore`**: Dedicated to fetching and holding the `dashboardMetrics`.

## 2. API & Interceptor Interactions
- **`apiClient.js`**: A centralized Axios instance pointing to `/api/v1`. 
- **Request Interceptor**: Extracts `ev_assist_token` from `localStorage` and injects it into every request headers automatically.
- **Response Interceptor**: Flattens nested Axios responses. Crucially, if the backend ever returns a `401 Unauthorized` (e.g. JWT expires), the interceptor forcefully strips the token from localStorage, implicitly logging the user out.

## 3. Data Ownership
- The Backend remains the absolute Source of Truth.
- Zustand acts purely as a Client-Side Cache to prevent redundant API calls during routing transitions.
