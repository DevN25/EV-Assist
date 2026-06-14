const OpenChargeMapClient = require('../integrations/openChargeMap');
const ChargingStation = require('../models/ChargingStation');
const { rankStations } = require('../algorithms/ChargingRecommendationAlgorithm');
const { logInfo, logError } = require('../utils/logging');

const ChargingService = {
  /**
   * Normalizes raw OpenChargeMap API data into a predictable internal schema
   */
  normalizeCharger: (raw) => {
    // Safely extract connections and find max power
    const connections = raw.Connections || [];
    let maxPowerKw = 0;
    
    if (connections.length > 0) {
      const powers = connections.map(c => c.PowerKW || 0);
      maxPowerKw = Math.max(...powers);
    }
    
    // Safely extract operational status
    let status = 'Unknown';
    if (raw.StatusType) {
      status = raw.StatusType.Title || (raw.StatusType.IsOperational ? 'Operational' : 'Offline');
    }

    return {
      ...raw, // Preserve raw fields for backwards compatibility with unchanged services (e.g., AddressInfo)
      id: raw.ID,
      uuid: raw.UUID,
      latitude: raw.AddressInfo?.Latitude,
      longitude: raw.AddressInfo?.Longitude,
      connectors: connections,
      status: status,
      max_power_kw: maxPowerKw
    };
  },

  getOptimalChargers: async (polygonArray, userPrefFastCharge, radiusKm = 30) => {
    try {
      logInfo('ChargingService', 'Orchestrating charger retrieval and recommendation');

      // 1. Check local database for known stations inside polygon
      // In a real implementation, $geoIntersects would be used here via Mongoose.
      // let localStations = await ChargingStation.find({ ...geoQuery });
      
      // 2. Fetch live data via Integration Client to ensure status is up to date
      const liveStations = await OpenChargeMapClient.getStationsNearPolygon(polygonArray, radiusKm);
      
      // 2.5 Normalize raw schema to internal schema
      const normalizedStations = (liveStations || []).map(ChargingService.normalizeCharger);
      
      // 3. Delegate ranking and filtering to the Algorithm Layer
      const recommendedStations = rankStations(normalizedStations, { user_pref_fast_charge: userPrefFastCharge });
      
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
