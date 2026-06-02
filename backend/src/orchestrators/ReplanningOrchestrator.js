const RouteService = require('../services/RouteService');
const WeatherService = require('../services/WeatherService');
const ChargingService = require('../services/ChargingService');
const BatteryService = require('../services/BatteryService');
const { logInfo, logError } = require('../utils/logging');
const { AppError } = require('../utils/errors');

const ReplanningOrchestrator = {
  recalculateRoute: async (tripId, currentLocation, currentSoc, currentDestination) => {
    try {
      logInfo('ReplanningOrchestrator', `Initiating dynamic replan for trip ${tripId}`);
      
      // 1. Fetch new route to destination from current location
      const newRoute = await RouteService.getPrimaryRoute(currentLocation, currentDestination);
      
      // 2. Fetch updated weather
      const newWeather = await WeatherService.getRouteWeather(currentLocation.lat, currentLocation.lng);
      
      // 3. Recalculate battery drop
      const newBatteryDrop = BatteryService.calculateSegmentConsumption(
        newRoute.legs[0].distance.value / 1000, 
        200, 0, newWeather.temperature_c, newWeather.precipitation_mm > 0
      );
      
      // 4. Find emergency chargers if SOC drops below critical thresholds
      let emergencyChargers = [];
      if (currentSoc - newBatteryDrop < 10) {
        logInfo('ReplanningOrchestrator', `CRITICAL SOC PREDICTED. Locating emergency chargers.`);
        emergencyChargers = await ChargingService.getOptimalChargers([[currentLocation.lat, currentLocation.lng]], true);
      }
      
      logInfo('ReplanningOrchestrator', 'Replanning complete');
      return { 
        status: 'UPDATED', 
        route: newRoute,
        projected_drop_kwh: newBatteryDrop,
        emergency_chargers: emergencyChargers
      };
    } catch (error) {
      logError('ReplanningOrchestrator', 'Failed to replan route dynamically', error);
      throw new AppError('Dynamic replanning pipeline failed', 500, 'ORCHESTRATOR_ERROR');
    }
  }
};

module.exports = ReplanningOrchestrator;
