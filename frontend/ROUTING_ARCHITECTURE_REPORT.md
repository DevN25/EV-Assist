# ROUTING ARCHITECTURE REPORT (Phase 3C)

## 1. Core Implementation
Routing is handled by `react-router-dom` v6 inside `AppRouter.jsx`. The entire DOM is strictly isolated into two domains: Public and Protected.

## 2. Route Map
### Public Routes (Wrapped in `PublicRoute.jsx`)
If a user is logged in, these routes bounce them to `/dashboard`.
- `/` -> LandingPage
- `/login` -> LoginPage
- `/register` -> RegisterPage

### Protected Routes (Wrapped in `ProtectedRoute.jsx`)
If a user is not logged in, or their token expires, these routes bounce them to `/login`.
- `/dashboard` -> DashboardPage
- `/trips/plan` -> TripPlannerPage
- `/trips/results` -> RouteResultsPage
- `/vehicles` -> VehiclePage
- `/tourism` -> TourismPage
- `/analytics` -> AnalyticsPage
- `/profile` -> ProfilePage
- `/profile/preferences` -> PreferencesPage

## 3. Navigation Flow Lifecycle
1. User enters `http://localhost:5173/`.
2. `AppRouter` mounts -> calls `checkSession()`.
3. Loading screen active.
4. Token verified -> Set `isAuthenticated = true`.
5. `AppRouter` detects authentication -> fires `loadPreferences()` from `usePreferenceStore` to pull Smart Memory defaults.
6. User clicks `Plan Trip` -> Navigates to `/trips/plan` -> Planner inputs are instantly pre-filled with data from `usePreferenceStore`.
