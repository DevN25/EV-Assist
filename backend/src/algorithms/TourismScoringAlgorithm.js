/**
 * SECTION A — Purpose: Score POIs based on charging dwell time, user preferences, and real-time context.
 * SECTION B — Inputs: pois_array, dwell_time_mins, pref_cost_level, req_family_friendly, estimated_arrival_hour_24h, is_raining
 * SECTION C — Outputs: top_matching_pois
 * SECTION D — Mathematical Formulation: 
 *   Score = Base Rating + TimeOfDayBonus - WeatherPenalty - DwellTimeMismatch - CostMismatch
 */

const scoreTourismPOIs = (pois, dwell_time_mins, pref_cost_level, req_family_friendly, estimated_arrival_hour_24h = 12, is_raining = false) => {
  if (dwell_time_mins < 15 || !pois) return [];
  
  let validPOIs = pois.filter(p => p.estimated_duration_mins <= dwell_time_mins);
  if (req_family_friendly) validPOIs = validPOIs.filter(p => p.family_friendly === true);
  
  const scored = validPOIs.map(p => {
    let score = (p.rating || 3.0) * 20; // max 100
    const cat = (Array.isArray(p.category) ? p.category.join(' ') : String(p.category || '')).toLowerCase();
    
    // 1. Time-of-Day Context
    // Boost restaurants during lunch (11-14) and dinner (17-20)
    if (cat.includes('restaurant') || cat.includes('food') || cat.includes('cafe')) {
      if ((estimated_arrival_hour_24h >= 11 && estimated_arrival_hour_24h <= 14) || 
          (estimated_arrival_hour_24h >= 17 && estimated_arrival_hour_24h <= 20)) {
        score += 25; 
      }
    }
    
    // 2. Weather Context
    // Penalize outdoor activities if raining
    if (is_raining && (cat.includes('park') || cat.includes('scenic') || cat.includes('outdoor'))) {
      score -= 50; 
    }
    // Boost indoor activities if raining
    if (is_raining && (cat.includes('museum') || cat.includes('mall') || cat.includes('indoor'))) {
      score += 20;
    }
    
    // 3. Dwell-Time Matching (Ideal POI takes exactly as long as the car needs to charge)
    const timeDelta = dwell_time_mins - p.estimated_duration_mins;
    if (timeDelta >= 0 && timeDelta <= 10) {
      score += 15; // Perfect match
    } else if (timeDelta > 30) {
      score -= 15; // User waiting bored
    }
    
    // 4. Cost Mismatch Penalty
    if (p.cost_level && pref_cost_level && p.cost_level !== pref_cost_level) {
      score -= 10;
    }
    
    return { ...p, match_score: score };
  });
  
  // Filter out any terrible matches (score < 0)
  return scored.filter(p => p.match_score >= 0).sort((a, b) => b.match_score - a.match_score).slice(0, 5); 
};

module.exports = { scoreTourismPOIs };
