/**
 * SECTION A — Purpose: Calculate the psychological Range Anxiety Index (RAI) score for a route.
 * SECTION B — Inputs: current_margin_pct, distance_to_next_km, charger_density, backup_count, expected_wait_mins, complexity_score
 * SECTION C — Outputs: rai_score (0-100, where 100 is extreme anxiety)
 * SECTION D — Mathematical Formulation: 
 *   RAI = Σ(weight_i * normalized_factor_i)
 * SECTION E — Internal Steps: 
 *   1. Normalize inputs to 0-100 penalty scales.
 *   2. Multiply by RAI_WEIGHTS.
 *   3. Sum to final score.
 * SECTION F — Edge Cases: Margin <= 0 forces RAI to 100 immediately.
 * SECTION G — Computational Complexity: O(1)
 */

const { RAI_WEIGHTS } = require('../../utils/constants');
const { normalizeScore } = require('../../utils/math');

const calculateRAI = (inputs) => {
  if (inputs.current_margin_pct <= 0) return 100;
  
  // Normalize penalties (higher means more anxiety)
  const marginPenalty = normalizeScore(inputs.current_margin_pct, 5, 30); // 5% margin = 100 penalty, 30% = 0 penalty
  const distancePenalty = normalizeScore(100 - inputs.distance_to_next_km, 0, 100); // Farther = more anxiety
  const densityPenalty = normalizeScore(inputs.charger_density, 0, 5); // 0 density = 100 penalty, 5+ = 0
  const backupPenalty = normalizeScore(inputs.backup_count, 0, 3);
  const waitPenalty = normalizeScore(60 - inputs.expected_wait_mins, 0, 60); // 60 mins wait = 100 penalty
  const complexityPenalty = inputs.complexity_score; // 0-100 directly mapped
  
  const finalScore = 
    (marginPenalty * RAI_WEIGHTS.BATTERY_MARGIN) +
    (distancePenalty * RAI_WEIGHTS.DISTANCE_TO_CHARGER) +
    (densityPenalty * RAI_WEIGHTS.CHARGER_DENSITY) +
    (backupPenalty * RAI_WEIGHTS.BACKUP_AVAILABILITY) +
    (waitPenalty * RAI_WEIGHTS.WAIT_TIME) +
    (complexityPenalty * RAI_WEIGHTS.ROUTE_COMPLEXITY);
    
  return Math.min(100, Math.max(0, finalScore));
};

module.exports = { calculateRAI };
