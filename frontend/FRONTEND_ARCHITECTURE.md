# FRONTEND ARCHITECTURE (Phase 3A)

## Technology Stack
- **Framework:** React + Vite
- **Styling:** Tailwind CSS (Premium glassmorphism, dynamic gradients, dark mode priority)
- **Routing:** React Router DOM (v6+)
- **API Client:** Axios (with interceptors for JWT injection)
- **State Management:** Zustand (Strictly avoiding Redux in favor of leaner, hook-based stores)

---

## 1. Page Inventory
- **Landing Page:** High-impact hero section, feature highlights, call to action.
- **Login / Registration Page:** Secure forms with Zod schema validation (matching backend schemas).
- **Dashboard:** High-level analytics, recent trips, active vehicle status.
- **Trip Planner:** Map interface, origin/destination inputs, trip mode toggles.
- **Route Results:** Waterfall view of the generated route, battery consumption, and chargers.
- **Tourism Planner:** Interactive POI selector to fill charging dwell times.
- **Vehicle Management:** CRUD interface for mapping EV specifications.
- **Analytics:** Data visualizations (Chart.js/Recharts) for RAI/RRS scores over time.
- **Profile:** User settings and preferences.

---

## 2. Navigation Architecture
- **Navbar (Top):** Logo, Theme Toggle (Light/Dark), User Profile Dropdown.
- **Sidebar (Left, Collapsible):** Main navigation links (Dashboard, Trip Planner, My Vehicles, Analytics, Settings).
- **Mobile Navigation:** Bottom tab bar for core features (Map, Vehicles, Profile), hamburger menu for secondary options.

---

## 3. Component Hierarchy
- **Layout:** `Header`, `Sidebar`, `Footer`, `MobileTabBar`
- **Cards:** `RouteCard`, `ChargerCard`, `WeatherCard`, `TourismCard`, `BatteryCard`, `AnalyticsCard`
- **Feedback:** `LoadingSpinner`, `SkeletonLoader`, `ErrorToast`, `EmptyState`
- **Forms:** `TextInput`, `SelectDropdown`, `PrimaryButton`, `SecondaryButton`

---

## 4. State Management Strategy (Zustand)
- **`useAuthStore`:** Manages `user`, `token`, `isAuthenticated`, `login()`, `logout()`.
- **`useVehicleStore`:** Manages `vehicles[]`, `activeVehicleId`, `fetchVehicles()`, `addVehicle()`.
- **`useTripStore`:** Manages `currentTripPayload`, `routeResults`, `loadingState`, `setOrigin()`, `setDestination()`.
- **`useAnalyticsStore`:** Manages `dashboardMetrics`, `timeframe`, `fetchMetrics()`.

---

## 5. API Integration Strategy
- **Landing/Auth ->** Calls `POST /api/v1/auth/login`, `POST /api/v1/auth/register`
- **Vehicle Management ->** Calls `GET /api/v1/vehicles`, `POST /api/v1/vehicles`
- **Trip Planner ->** Calls `POST /api/v1/trips/plan`
- **Route Results ->** Dynamically consumes the massive `201 Created` payload (Route Polyline, Battery drop, Chargers, Tourism POIs, RAI/RRS).
- **Analytics ->** Calls `GET /api/v1/analytics/dashboard?timeframe=30d`

---

## 6. User Journey Mapping
`User Login` 
↓
lands on `Dashboard` 
↓
clicks "New Trip" and enters `Trip Planning` 
↓
Selects `Active Vehicle` 
↓
Hits "Plan Route" -> `Route Analysis` (Backend generates plan) 
↓
Reviews `Charging Recommendations` & `Tourism Suggestions` 
↓
`Trip Completion` (Saved to history).
