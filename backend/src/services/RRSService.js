const { calculateRRS } = require('../algorithms/RouteReliabilityAlgorithm');
const { logInfo, logError } = require('../utils/logging');

const RRSService = {
  generateScore: (maxGapKm, vehicleRangeKm, averageUptimePct, fastChargerRatio, densityScore) => {
    try {
      logInfo('RRSService', 'Orchestrating Route Reliability score generation');
      
      // Delegate computation to the Algorithm Layer
      const rrsScore = calculateRRS(
        maxGapKm,
        vehicleRangeKm,
        averageUptimePct,
        fastChargerRatio,
        densityScore
      );
      
      return rrsScore;
    } catch (error) {
      logError('RRSService', 'Error generating RRS score', error);
      throw error;
    }
  }
};

module.exports = RRSService;
