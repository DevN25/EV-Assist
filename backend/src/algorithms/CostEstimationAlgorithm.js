/**
 * SECTION A — Purpose: Estimate total energy and route costs dynamically with Time-of-Use (TOU).
 * SECTION B — Inputs: required_kwh, estimated_arrival_hour_24h, local_rate_per_kwh, toll_cost
 * SECTION C — Outputs: total_cost_value
 * SECTION D — Mathematical Formulation: Cost = (kWh * (rate * TOU_multiplier)) + tolls
 * SECTION E — Internal Steps: 
 *   1. Determine peak vs off-peak multiplier.
 *   2. Apply base rate.
 *   3. Add flat fees.
 */

const NATIONAL_AVG_RATE = 0.45; // Currency agnostic representation

// Time-of-Use multipliers
const getTOUMultiplier = (hour24) => {
  if (hour24 >= 16 && hour24 <= 21) return 1.5; // Peak demand (4 PM to 9 PM)
  if (hour24 >= 0 && hour24 <= 6) return 0.7; // Super off-peak (Midnight to 6 AM)
  return 1.0; // Standard rate
};

const estimateCost = (required_kwh, estimated_arrival_hour_24h = 12, local_rate_per_kwh = null, toll_cost = 0) => {
  const baseRate = local_rate_per_kwh !== null ? local_rate_per_kwh : NATIONAL_AVG_RATE;
  
  const touMultiplier = getTOUMultiplier(estimated_arrival_hour_24h);
  const effectiveRate = baseRate * touMultiplier;
  
  const energyCost = required_kwh * effectiveRate;
  return energyCost + toll_cost;
};

module.exports = { estimateCost };
