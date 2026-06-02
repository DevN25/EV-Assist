const { predictConsumption } = require('../algorithms/BatteryPredictionAlgorithm');
const { logInfo, logError } = require('../utils/logging');

const BatteryService = {
  calculateSegmentConsumption: (distance_km, base_efficiency_wh_km, elevation_delta_m, temp_c, is_raining) => {
    logInfo('BatteryService', 'Orchestrating battery consumption prediction for segment');
    try {
      // Delegate completely to Algorithm Layer. No math here.
      const consumptionKwh = predictConsumption(
        distance_km, 
        base_efficiency_wh_km, 
        elevation_delta_m, 
        temp_c, 
        is_raining
      );
      
      return consumptionKwh;
    } catch (error) {
      logError('BatteryService', 'Failed to predict segment consumption', error);
      throw error;
    }
  }
};

module.exports = BatteryService;
