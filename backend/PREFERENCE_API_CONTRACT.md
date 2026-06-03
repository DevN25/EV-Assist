# PREFERENCE API CONTRACT

## BASE URL
`http://localhost:5000/api/v1/preferences`

---

### 1. Get Preferences
- **Method:** `GET`
- **URL:** `/`
- **Auth Required:** Yes (Bearer Token)
- **Response Schema (200 OK):**
  ```json
  {
    "status": "success",
    "data": {
      "preferences": {
        "default_battery_reserve_pct": 20,
        "route_preference": "BALANCED",
        "dining": { "budget_level": "MODERATE", "family_friendly_required": false, "dietary_restrictions": [] },
        "lodging": { "min_star_rating": 3, "requires_ev_charging": true },
        "tourism_interests": [],
        "favorite_destinations": []
      }
    }
  }
  ```

### 2. Update Preferences
- **Method:** `PUT`
- **URL:** `/`
- **Auth Required:** Yes
- **Request Schema (Partial Updates Supported):**
  ```json
  {
    "route_preference": "FASTEST",
    "dining": { "dietary_restrictions": ["VEGETARIAN"] }
  }
  ```
- **Response Schema (200 OK):** Updated preferences object.

### 3. Add Favorite Destination
- **Method:** `POST`
- **URL:** `/destinations`
- **Auth Required:** Yes
- **Request Schema:**
  ```json
  {
    "label": "Work",
    "address": "123 Tech Avenue, Silicon Valley",
    "coordinates": { "lat": 37.3861, "lng": -122.0839 }
  }
  ```
- **Response Schema (201 Created):** Updated `favorite_destinations` array.

### 4. Remove Favorite Destination
- **Method:** `DELETE`
- **URL:** `/destinations/:destId`
- **Auth Required:** Yes
- **Response Schema (200 OK):** Updated `favorite_destinations` array.
