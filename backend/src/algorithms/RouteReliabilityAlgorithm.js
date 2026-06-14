/**
 * SECTION A — Purpose: Evaluate the structural reliability of a route based on charging infrastructure and statistical variance.
 * SECTION B — Inputs: max_gap_km, vehicle_range_km, average_uptime_pct, fast_charger_ratio, density_score, elevation_variance_m
 * SECTION C — Outputs: rrs_score (0-100, where 100 is highly reliable)
 * SECTION D — Mathematical Formulation: 
 *   RRS = Σ(weight_i * reliability_factor_i) - Terrain Variance Penalty
 * SECTION E — Internal Steps: 
 *   1. Calculate gap safety (gap relative to range).
 *   2. Normalize other factors.
 *   3. Apply variance penalty for unpredictable terrain.
 *   4. Multiply by RRS_WEIGHTS and sum.
 */

const { RRS_WEIGHTS } = require('../utils/constants');

const calculateRRS = (max_gap_km, vehicle_range_km, average_uptime_pct, fast_charger_ratio, density_score, elevation_variance_m = 0) => {
  if (max_gap_km >= vehicle_range_km) return 0; // Structurally impossible
  
  // 1. Gap Safety: Ratio of range left over after crossing the biggest gap
  let gapSafety = ((vehicle_range_km - max_gap_km) / vehicle_range_km) * 100;
  gapSafety = Math.min(100, gapSafety * 1.5); // Buffer curve
  
  // 2. Terrain Variance Penalty (High elevation variance creates unpredictable consumption)
  if (elevation_variance_m > 500) {
    gapSafety -= 10; // Severe mountainous terrain reduces confidence
  } else if (elevation_variance_m > 200) {
    gapSafety -= 5;  // Hilly terrain
  }
  
  const uptimeScore = average_uptime_pct; // 0-100
  const fastChargerScore = fast_charger_ratio * 100; // 0-100
  const densityNormalized = Math.min(100, (density_score / 10) * 100); 
  
  const finalScore = 
    (gapSafety * RRS_WEIGHTS.GAP_SAFETY) +
    (uptimeScore * RRS_WEIGHTS.UPTIME_RELIABILITY) +
    (fastChargerScore * RRS_WEIGHTS.FAST_CHARGER_RATIO) +
    (densityNormalized * RRS_WEIGHTS.DENSITY);
    
  return Math.min(100, Math.max(0, finalScore));
};

module.exports = { calculateRRS };
