const { calculateRAI } = require('../algorithms/RangeAnxietyAlgorithm');
const { logInfo, logError } = require('../utils/logging');

const RAIService = {
  generateScore: (marginPct, distanceToNext, chargerDensity, backupCount, waitMins, complexityScore) => {
    try {
      logInfo('RAIService', 'Orchestrating Range Anxiety score generation');
      
      const payload = {
        current_margin_pct: marginPct,
        distance_to_next_km: distanceToNext,
        charger_density: chargerDensity,
        backup_count: backupCount,
        expected_wait_mins: waitMins,
        complexity_score: complexityScore
      };

      // Delegate pure mathematical computation to the Algorithm Layer
      const raiScore = calculateRAI(payload);
      
      return raiScore;
    } catch (error) {
      logError('RAIService', 'Error generating RAI score', error);
      throw error;
    }
  }
};

module.exports = RAIService;
