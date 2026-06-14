/**
 * SECTION A — Purpose: Recommend optimal chargers using advanced multi-variable scoring.
 * SECTION B — Inputs: stations_array, options (current_soc_pct, user_pref_fast_charge)
 * SECTION C — Outputs: sorted_stations_array
 * SECTION D — Mathematical Formulation: 
 *   Score = Base + SpeedBonus + SOC_Alignment - DetourPenalty + NetworkTrust
 */

const rankStations = (stations, { current_soc_pct = 50, user_pref_fast_charge = true } = {}) => {
  if (!stations || stations.length === 0) return [];
  
  const scored = stations.map(station => {
    let score = 100;
    
    // 1. Operational Penalties (Hard constraints)
    const statusStr = (station.status || '').toLowerCase();
    if (statusStr.includes('offline') || statusStr.includes('not operational')) score -= 1000;
    if (statusStr.includes('in-use') || statusStr.includes('in use') || statusStr === 'currently in use') score -= 40;
    
    // 2. Charging Curve Alignment (EVs charge fastest below 20% SOC)
    if (current_soc_pct < 20) {
      score += 30; // Ideal time to charge
    } else if (current_soc_pct > 80) {
      score -= 50; // Waste of time to fast charge above 80%
    }
    
    // 3. Hardware / Speed Optimization
    const maxSpeed = station.max_power_kw || 0;
    if (user_pref_fast_charge) {
      if (maxSpeed >= 150) score += 40; // Ultra-fast
      else if (maxSpeed >= 50) score += 20; // Fast
      else if (maxSpeed <= 22) score -= 30; // Slow highway penalty
    }
    
    // 4. Detour Penalty (distance from optimal corridor)
    // Assuming station.distance_km represents the detour distance off the highway
    const detourKm = station.distance_km || 0;
    if (detourKm > 0) {
      score -= (detourKm * 5); // -5 points per km off route
    }
    
    // 5. Network Trust / Reliability Bonus
    const network = (station.operator || '').toLowerCase();
    if (network.includes('tesla') || network.includes('electrify america') || network.includes('ionity')) {
      score += 15;
    } else if (!network || network === 'unknown') {
      score -= 10;
    }
    
    return { ...station, heuristic_score: score };
  });
  
  return scored.filter(s => s.heuristic_score > 0).sort((a, b) => b.heuristic_score - a.heuristic_score);
};

module.exports = { rankStations };
