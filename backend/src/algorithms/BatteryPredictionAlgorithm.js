/**
 * SECTION A — Purpose: Accurately predict EV battery consumption across a specific route segment using advanced physics.
 * SECTION B — Inputs: distance_km, base_efficiency_wh_km, elevation_delta_m, temp_c, is_raining, avg_speed_kmh
 * SECTION C — Outputs: energy_consumed_kwh
 * SECTION D — Mathematical Formulation: 
 *   Temp Penalty = 0.004 * (T - 22)^2
 *   Aero Penalty = (Speed > 90) ? ((Speed - 90)^2 * 0.0003) : 0
 *   Gravity = Climb ? (+2.5 Wh/m) : (-1.5 Wh/m) (Regen is not 100% efficient)
 */

const { WEATHER_COEFFICIENTS } = require('../utils/constants');

const predictConsumption = (distance_km, base_efficiency_wh_km, elevation_delta_m, temp_c, is_raining, avg_speed_kmh = 80) => {
  // 1. Temperature Physics (Li-ion optimal at ~22C, parabolic efficiency drop-off)
  const tempDiff = temp_c - 22;
  const tempPenaltyPct = 0.004 * Math.pow(tempDiff, 2); 
  
  // 2. Weather/Road Surface (Rain = water displacement resistance)
  const rainPenaltyPct = is_raining ? 0.15 : 0;
  
  // 3. Aerodynamic Drag (Non-linear increase at highway speeds)
  let speedPenaltyPct = 0;
  if (avg_speed_kmh > 90) {
    speedPenaltyPct = Math.pow(avg_speed_kmh - 90, 2) * 0.0003;
  }
  
  // Total modifier applied to the base Wh/km
  const totalMultiplier = 1.0 + tempPenaltyPct + rainPenaltyPct + speedPenaltyPct;
  let energy_wh = distance_km * (base_efficiency_wh_km * totalMultiplier);
  
  // 4. Gravity & Kinetic Recovery (Elevation)
  // Lifting a 2000kg EV takes ~2.5 Wh per meter. 
  // Regenerative braking is only ~60% efficient, so we only recover ~1.5 Wh per meter descending.
  if (elevation_delta_m > 0) {
    energy_wh += elevation_delta_m * 2.5; // Climb penalty
  } else {
    energy_wh += elevation_delta_m * 1.5; // Descent recovery (negative addition)
  }
  
  // 5. Hard boundaries (Cannot recover more than 40% of the flat energy cost on a descent)
  const max_regen = (distance_km * base_efficiency_wh_km) * -0.40;
  if (energy_wh < max_regen) {
    energy_wh = max_regen;
  }
  
  return Math.max(0, energy_wh / 1000); // Return kWh, never negative absolute total
};

module.exports = { predictConsumption };
