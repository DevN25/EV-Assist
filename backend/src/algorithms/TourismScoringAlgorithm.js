/**
 * SECTION A — Purpose: Score POIs based on charging dwell time and user preferences.
 * SECTION B — Inputs: pois_array, dwell_time_mins, pref_cost_level, req_family_friendly
 * SECTION C — Outputs: top_matching_pois
 * SECTION D — Mathematical Formulation: 
 *   Score = (rating * 20) - time_delta_penalty - cost_mismatch_penalty
 * SECTION E — Internal Steps: 
 *   1. Filter out POIs that take longer than dwell_time.
 *   2. Filter by family_friendly if required.
 *   3. Score and sort.
 * SECTION F — Edge Cases: Dwell time < 15 mins returns no POIs (too short).
 * SECTION G — Computational Complexity: O(N log N)
 */

const scoreTourismPOIs = (pois, dwell_time_mins, pref_cost_level, req_family_friendly) => {
  if (dwell_time_mins < 15 || !pois) return [];
  
  let validPOIs = pois.filter(p => p.estimated_duration_mins <= dwell_time_mins);
  if (req_family_friendly) validPOIs = validPOIs.filter(p => p.family_friendly === true);
  
  const scored = validPOIs.map(p => {
    let score = (p.rating || 3.0) * 20; // max 100
    
    // Penalty if POI takes significantly less time than charge (user waiting bored)
    const timeDelta = dwell_time_mins - p.estimated_duration_mins;
    if (timeDelta > 30) score -= 15;
    
    // Penalty for cost mismatch
    if (p.cost_level !== pref_cost_level) score -= 10;
    
    return { ...p, match_score: score };
  });
  
  return scored.sort((a, b) => b.match_score - a.match_score).slice(0, 5); // Return top 5
};

module.exports = { scoreTourismPOIs };
