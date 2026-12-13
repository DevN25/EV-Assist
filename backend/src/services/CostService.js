const { estimateCost } = require('../algorithms/CostEstimationAlgorithm');
const { logInfo, logError } = require('../utils/logging');

const CostService = {
  calculateTripCost: (required_kwh, local_rate_per_kwh, toll_cost) => {
    try {
      logInfo('CostService', 'Orchestrating cost estimation');
      
      // Delegate to Algorithm Layer (required_kwh, estimated_arrival_hour_24h, local_rate_per_kwh, toll_cost)
      const totalCost = estimateCost(required_kwh, 12, local_rate_per_kwh, toll_cost);
      
      return totalCost;
    } catch (error) {
      logError('CostService', 'Error calculating trip cost', error);
      throw error;
    }
  }
};

module.exports = CostService;
