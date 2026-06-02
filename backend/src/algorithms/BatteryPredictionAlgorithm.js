/**
 * SECTION A — Purpose: Accurately predict EV battery consumption across a specific route segment.
 * SECTION B — Inputs: distance_km, base_efficiency_wh_km, elevation_delta_m, temp_c, is_raining
 * SECTION C — Outputs: energy_consumed_kwh
 * SECTION D — Mathematical Formulation: 
 *   E = d * (base_eff * weather_mod) + (elevation_delta * 0.0025)
 * SECTION E — Internal Steps: 
 *   1. Calculate weather modifier based on temp_c and is_raining.
 *   2. Apply elevation physics (climbing consumes, descending regenerates).
 *   3. Convert Wh to kWh.
 * SECTION F — Edge Cases: Extreme descents cap regeneration to 15% to prevent impossible battery gains.
 * SECTION G — Computational Complexity: O(1)
 */

const { WEATHER_COEFFICIENTS } = require('../../utils/constants');

const predictConsumption = (distance_km, base_efficiency_wh_km, elevation_delta_m, temp_c, is_raining) => {
  let multiplier = 1.0;
  if (temp_c < WEATHER_COEFFICIENTS.COLD_THRESHOLD_C) multiplier += WEATHER_COEFFICIENTS.COLD_PENALTY_PCT;
  else if (temp_c > WEATHER_COEFFICIENTS.HOT_THRESHOLD_C) multiplier += WEATHER_COEFFICIENTS.HOT_PENALTY_PCT;
  if (is_raining) multiplier += WEATHER_COEFFICIENTS.RAIN_PENALTY_PCT;
  
  const weather_adjusted_eff = base_efficiency_wh_km * multiplier;
  let energy_wh = distance_km * weather_adjusted_eff;
  
  // Elevation physics: ~2.5 Wh per meter of elevation gain/loss
  const elevation_impact_wh = elevation_delta_m * 2.5;
  energy_wh += elevation_impact_wh;
  
  // Prevent infinite regeneration on steep slopes (cap at -15% of distance base)
  const max_regen = (distance_km * base_efficiency_wh_km) * -0.15;
  if (energy_wh < max_regen) {
    energy_wh = max_regen;
  }
  
  return Math.max(0, energy_wh / 1000); // return kWh, floor at 0
};

module.exports = { predictConsumption };
