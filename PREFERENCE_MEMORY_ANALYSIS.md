# PREFERENCE MEMORY ANALYSIS

## Objective
Evaluate whether the current EV-Assist backend architecture supports **Smart Preference Memory** (long-term user personalization).

## 1. Existing Support
- **Vehicle Profiles:** Users can save multiple EVs to their account via `Vehicle.js` and the `saved_vehicles` array in `User.js`.
- **Basic Tolerance:** `User.js` contains a rudimentary `preferences.max_anxiety_tolerance` and `preferences.preferred_poi_types`.
- **Trip History:** `Trip.js` stores historical routes tied to the user, allowing for a "Trip History" page.

## 2. Missing Support (The Gap)
The current architecture **fails** to support deep, persistent personalization:
1. **Preferred Vehicle:** No way to designate a "Default" EV. The user must manually select their car every single trip.
2. **Vehicle Settings:** No storage for AC habits, payload weights, or degradation factors.
3. **Preferred Battery Reserve %:** Hardcoded in algorithms rather than pulled from user comfort levels.
4. **Preferred Route Type:** The Trip Planner lacks memory of whether the user prefers Scenic vs. Fastest routes.
5. **Restaurant Preferences:** No fields exist for `vegetarian`, `family-friendly`, or `budget`.
6. **Hotel Preferences:** No fields exist for `Star Rating` or `EV Charging Required`.
7. **Favorite Destinations:** No ability to save "Home" or "Work" for 1-click routing.

## 3. Architecture Impact
Without these preferences, the application acts statelessly. A user will have to manually configure their dietary restrictions, hotel budgets, and arrival battery % on *every single trip plan*. This drastically degrades the UX and prevents EV-Assist from feeling "Intelligent".

## 4. Backend Changes Required
- Create a dedicated `UserPreference` Mongoose model to decouple heavy preference JSONs from the lightweight `User` auth model.
- Build a `PreferenceService` and `PreferenceOrchestrator` to handle CRUD operations.
- Update `TripOrchestrator` to dynamically inject these preferences into the `CostEstimationAlgorithm` and `ChargingRecommendationAlgorithm` if the user leaves the trip form blank.
- Create REST APIs (`/api/v1/preferences`).

## 5. Frontend Changes Required
- Create a dedicated `usePreferenceStore` in Zustand.
- Build a comprehensive `Preference Management Page` (Profile Settings).
- Update the `TripPlannerPage` to automatically pre-fill inputs based on the `usePreferenceStore`.

**Conclusion:** Smart Preference Memory is fundamentally missing. It should be implemented before Phase 3C to ensure the frontend Trip Planner can be built perfectly the first time.
