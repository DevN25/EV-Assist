/**
 * SECTION A — Purpose: Recommend optimal chargers from an array of available stations along a path.
 * SECTION B — Inputs: stations_array, user_pref_fast_charge
 * SECTION C — Outputs: sorted_stations_array
 * SECTION D — Mathematical Formulation: 
 *   Score = base + (speed_bonus) - (status_penalty)
 * SECTION E — Internal Steps: 
 *   1. Evaluate offline/in-use penalties.
 *   2. Map each station to a heuristic score based on power rating.
 *   3. Sort array descending by score.
 * SECTION F — Edge Cases: Empty array returns empty. All stations offline returns empty.
 * SECTION G — Computational Complexity: O(N log N) due to sorting.
 */

const rankStations = (stations, user_pref_fast_charge = true) => {
  if (!stations || stations.length === 0) return [];
  
  const scored = stations.map(station => {
    let score = 100;
    
    // Penalize offline or in-use safely using normalized status
    const statusStr = (station.status || '').toLowerCase();
    if (statusStr.includes('offline') || statusStr.includes('not operational')) score -= 100;
    if (statusStr.includes('in-use') || statusStr.includes('in use') || statusStr === 'currently in use') score -= 30;
    
    // Reward fast chargers if preferred using normalized max_power_kw
    const maxSpeed = station.max_power_kw || 0;
    if (user_pref_fast_charge && maxSpeed > 50) score += 20;
    else if (maxSpeed <= 22) score -= 20; // slow charger penalty for highway
    
    return { ...station, heuristic_score: score };
  });
  
  return scored.filter(s => s.heuristic_score > 0).sort((a, b) => b.heuristic_score - a.heuristic_score);
};

module.exports = { rankStations };
