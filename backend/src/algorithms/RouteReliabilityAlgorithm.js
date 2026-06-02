/**
 * SECTION A — Purpose: Evaluate the structural reliability of a route based on charging infrastructure.
 * SECTION B — Inputs: max_gap_km, vehicle_range_km, average_uptime_pct, fast_charger_ratio, density_score
 * SECTION C — Outputs: rrs_score (0-100, where 100 is highly reliable)
 * SECTION D — Mathematical Formulation: 
 *   RRS = Σ(weight_i * reliability_factor_i)
 * SECTION E — Internal Steps: 
 *   1. Calculate gap safety (gap relative to range).
 *   2. Normalize other factors.
 *   3. Multiply by RRS_WEIGHTS and sum.
 * SECTION F — Edge Cases: If max_gap_km >= vehicle_range_km, RRS immediately equals 0 (route impossible).
 * SECTION G — Computational Complexity: O(1)
 */

const { RRS_WEIGHTS } = require('../../utils/constants');

const calculateRRS = (max_gap_km, vehicle_range_km, average_uptime_pct, fast_charger_ratio, density_score) => {
  if (max_gap_km >= vehicle_range_km) return 0; // Structurally impossible
  
  // Gap Safety: Ratio of range left over after crossing the biggest gap
  let gapSafety = ((vehicle_range_km - max_gap_km) / vehicle_range_km) * 100;
  gapSafety = Math.min(100, gapSafety * 1.5); // Buffer curve
  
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
