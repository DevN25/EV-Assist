/**
 * SECTION A — Purpose: Estimate total energy and route costs.
 * SECTION B — Inputs: required_kwh, local_rate_per_kwh, toll_cost
 * SECTION C — Outputs: total_cost_value
 * SECTION D — Mathematical Formulation: Cost = (kWh * rate) + tolls
 * SECTION E — Internal Steps: Arithmetic sum.
 * SECTION F — Edge Cases: Missing local rate defaults to national average.
 * SECTION G — Computational Complexity: O(1)
 */

const NATIONAL_AVG_RATE = 0.45; // Currency agnostic representation

const estimateCost = (required_kwh, local_rate_per_kwh = null, toll_cost = 0) => {
  const rate = local_rate_per_kwh !== null ? local_rate_per_kwh : NATIONAL_AVG_RATE;
  const energyCost = required_kwh * rate;
  return energyCost + toll_cost;
};

module.exports = { estimateCost };
