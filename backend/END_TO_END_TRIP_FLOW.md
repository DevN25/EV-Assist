# END-TO-END TRIP GENERATION FLOW

This document maps the exact synchronous execution path of the `TripOrchestrator`.

```mermaid
graph TD
    A[User Submits Request] --> B[TripOrchestrator]
    B --> C{1. RouteService}
    C -->|Queries Maps API| D[Primary Route Polyline]
    D --> E{2. WeatherService}
    E -->|Queries Cache/OpenWeather| F[Segment Topography & Weather]
    F --> G{3. BatteryService}
    G -->|Runs Physics Algorithm| H[Predicted Energy Required]
    H --> I{4. ChargingService}
    I -->|Fetches OpenChargeMap & Ranks| J[Recommended Stations]
    J --> K{5. CostService}
    K -->|Multiplies kWh by Grid Rate| L[Financial Estimate]
    L --> M{6. TourismService}
    M -->|Filters POIs by Dwell Time| N[Nearby Attractions]
    N --> O{7. RAIService}
    O -->|Computes Range Anxiety| P[RAI Score]
    P --> Q{8. RRSService}
    Q -->|Computes Route Reliability| R[RRS Score]
    R --> S[Final Trip Plan Object]
    S --> T[Controller Returns JSON]
```

## Step Breakdown
1. **User Request:** Frontend sends `{ origin, destination, current_soc, vehicle_id }`.
2. **Route Generation:** The shortest geographic path is resolved.
3. **Weather Processing:** Temperature and rain data are extracted along the polyline.
4. **Battery Prediction:** Base EV efficiency is penalized by the weather factors.
5. **Charging Recommendation:** If the battery cannot make the distance, stations are inserted into the route.
6. **Cost Estimation:** Energy multiplied by local rates.
7. **Tourism Recommendation:** Restaurants/Hotels are found near the selected charging stops.
8. **RAI / RRS:** Final psychological and infrastructural safety scores are calculated.
9. **Final Output:** The monolithic JSON is delivered back to the user app.
