# Required API Keys & Developer Guide

## Google Maps Platform
- **APIs Required:** Directions API, Distance Matrix API, Elevation API.
- **Setup Steps:** Create GCP Project -> Enable Billing -> Enable APIs -> Restrict Key to HTTP Referrers/Backend IP.
- **Free Tier Limits:** $200 free monthly credit (~40,000 Directions calls).
- **Cost Considerations:** The Alternative Routes flag (`alternatives: true`) increases the cost multiplier. Only query alternative routes if the primary route fails the RAI threshold check.

## Google Places
- **APIs Required:** Places API (New).
- **Setup Steps:** Same GCP Project as Maps -> Enable Places API.
- **Free Tier Limits:** Shared with the $200 Google Maps credit.
- **Recommended Caching:** Store high-rated POIs near popular charging hubs in the MongoDB `TourismRecommendations` collection to prevent redundant API lookups.

## OpenWeather
- **APIs Required:** One Call API 3.0.
- **Setup Steps:** Register on openweathermap.org -> Subscribe to One Call 3.0 -> Generate Key.
- **Free Tier Limits:** 1,000 API calls per day for free.
- **Recommended Caching:** Weather data is volatile but stable over hours. The MongoDB `WeatherCache` collection (with TTL) MUST be utilized to prevent hitting the 1,000/day limit.

## Open Charge Map
- **APIs Required:** POI (Points of Interest) API.
- **Setup Steps:** Register at openchargemap.org -> Generate API Key -> Provide App Name (`X-API-Key` header).
- **Usage Limits:** No strict hard limits, but abuse will result in an IP ban.
- **Recommended Strategy:** Download bounding boxes of regions entirely and cache locally in `ChargingStations` DB, only pinging the live API for status updates or when local queries return empty.

## Overall Expected Volume
- Assuming 50 Active Users planning 2 trips a day: ~3,000 API calls per month total.
- **Conclusion:** EV-Assist can comfortably run entirely within Free Tiers during Phase 4 Testing and the Final Presentation without incurring actual financial costs, provided caching strategies are implemented.
