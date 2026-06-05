const OpenChargeMapClient = require('../integrations/openChargeMap');
const ChargingStation = require('../models/ChargingStation');
const { rankStations } = require('../algorithms/ChargingRecommendationAlgorithm');
const { logInfo, logError } = require('../utils/logging');

const ChargingService = {
  getOptimalChargers: async (polygonArray, userPrefFastCharge) => {
    try {
      logInfo('ChargingService', 'Orchestrating charger retrieval and recommendation');

      // 1. Check local database for known stations inside polygon
      // In a real implementation, $geoIntersects would be used here via Mongoose.
      // let localStations = await ChargingStation.find({ ...geoQuery });
      
      // 2. Fetch live data via Integration Client to ensure status is up to date
      const liveStations = await OpenChargeMapClient.getStationsNearPolygon(polygonArray);
      
      // 3. Delegate ranking and filtering to the Algorithm Layer
      const recommendedStations = rankStations(liveStations, userPrefFastCharge);
      
      return recommendedStations;
    } catch (error) {
      logError('ChargingService', 'Error orchestrating charger recommendations, applying fallback', error.message || error);
      return {
        chargers: [],
        source: "fallback"
      };
    }
  }
};

module.exports = ChargingService;
