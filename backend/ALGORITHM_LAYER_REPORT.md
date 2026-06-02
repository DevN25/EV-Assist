# ALGORITHM LAYER REPORT (Phase 2C.4.5)

## 1. Algorithm Responsibilities
The `src/algorithms` directory encapsulates the computational core of EV-Assist. These modules are strictly decoupled from APIs, databases, and business orchestrators.
- **BatteryPrediction:** Computes precise energy drain/gain utilizing distance, weather penalties, and elevation physics.
- **RangeAnxiety (RAI):** Computes the psychological stress index using weighted normalization of battery margins, gaps, and wait times.
- **RouteReliability (RRS):** Computes the infrastructural stability of the route based on charger uptime, density, and hardware ratios.
- **CostEstimation:** Resolves basic financial outputs based on dynamically provided grid rates.
- **ChargingRecommendation:** Ranks and filters arrays of generic charging stations into highly-optimized recommendations based on user hardware constraints and status.
- **TourismScoring:** Connects EV charging dwell times to nearby POI durations, maximizing user satisfaction while waiting.

## 2. Formula Explanations
- **RAI/RRS Integration:** Both indices utilize a normalized 0-100 scale penalty system derived from `MathUtils.normalizeScore`. This prevents infinite bounds and ensures consistent UI rendering (e.g., a dial from 0 to 100).
- **Elevation Physics:** Standardized to ~2.5 Wh per meter of elevation change, capped at -15% regeneration to prevent physics-breaking energy gains on impossible slopes.

## 3. Dependency Mapping
- `Algorithms` depend **ONLY** on `/src/utils/constants.js` and `/src/utils/math/index.js`.
- Future `Services` will import these algorithms, pass the structured data into them, and save the resulting computations into the MongoDB state.

## 4. Testing Strategy
- Since these are **pure functional modules**, they are the easiest and most critical components to Unit Test in Jest. 
- You can test boundary conditions (e.g., `temp_c = -20`) immediately without mocking any databases or HTTP calls.

## 5. Research Relevance
This layer represents the primary "Novel Contribution" for the final year project. By isolating these algorithms, they can be highlighted in academic reports independently of the web framework surrounding them.
