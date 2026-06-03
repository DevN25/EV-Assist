# PREFERENCE MEMORY DESIGN SPECIFICATION

## 1. Database Schema (`UserPreference.js`)
To keep `User.js` lean for authentication, a 1-to-1 relational model will be created.

```javascript
const userPreferenceSchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  
  // Core EV Settings
  default_vehicle_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle' },
  default_battery_reserve_pct: { type: Number, default: 20, min: 5, max: 50 },
  
  // Routing Preferences
  route_preference: { type: String, enum: ['FASTEST', 'SCENIC', 'CHEAPEST', 'BALANCED'], default: 'BALANCED' },
  
  // POI & Dining Preferences
  dining: {
    dietary_restrictions: [{ type: String, enum: ['VEGETARIAN', 'VEGAN', 'HALAL', 'GLUTEN_FREE', 'NONE'] }],
    budget_level: { type: String, enum: ['BUDGET', 'MODERATE', 'PREMIUM'], default: 'MODERATE' },
    family_friendly_required: { type: Boolean, default: false }
  },
  
  // Lodging Preferences
  lodging: {
    min_star_rating: { type: Number, default: 3, min: 1, max: 5 },
    requires_ev_charging: { type: Boolean, default: true }
  },
  
  // Tourism Interests
  tourism_interests: [{ type: String, enum: ['NATURE', 'ADVENTURE', 'HISTORY', 'SHOPPING', 'RELIGIOUS', 'ART'] }],
  
  // Quick Actions
  favorite_destinations: [{
    label: { type: String }, // e.g., "Home", "Work"
    address: { type: String },
    coordinates: {
      lat: Number,
      lng: Number
    }
  }]
}, { timestamps: true });
```

## 2. Service & Orchestrator Responsibilities
- **`PreferenceOrchestrator`**: Coordinates fetching/updating preferences. Automatically creates a default `UserPreference` document when a new User registers.
- **`TripOrchestrator` (Updated)**: Before running the `generateTripPlan` algorithms, it fetches `UserPreference`. If the user didn't specify a battery reserve or POI type in the HTTP request, the Orchestrator falls back to their stored preferences.

## 3. API Endpoints
- `GET /api/v1/preferences` -> Returns the logged-in user's preference object.
- `PUT /api/v1/preferences` -> Overwrites the preference object (Partial updates allowed).
- `POST /api/v1/preferences/destinations` -> Pushes a new coordinate to the `favorite_destinations` array.
- `DELETE /api/v1/preferences/destinations/:id` -> Removes a favorite.

## 4. Frontend Store Structure (`usePreferenceStore.js`)
```javascript
import { create } from 'zustand';
import axios from '../services/api';

export const usePreferenceStore = create((set) => ({
  preferences: null,
  isLoading: false,
  fetchPreferences: async () => {
    // API GET call
  },
  updatePreferences: async (updates) => {
    // API PUT call
  },
  addFavoriteDestination: async (destination) => {
    // API POST call
  }
}));
```

## 5. UI Requirements (Preference Management Page)
- **Location:** Resides at `/profile/preferences` in the React Router.
- **Layout:** A tabbed interface or vertical scroll spy.
  - **Tab 1 (EV Defaults):** Dropdown to select default vehicle, slider for Target Arrival Battery %.
  - **Tab 2 (Route & POIs):** Toggle switches for "Avoid Tolls", "Scenic Routes", and checkbox grids for Dietary/Tourism interests.
  - **Tab 3 (Saved Locations):** A list view of "Home/Work" with quick-delete buttons and an "Add New Address" autocomplete field.
