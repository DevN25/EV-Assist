const RouteService = require('../services/RouteService');
const BatteryService = require('../services/BatteryService');
const WeatherService = require('../services/WeatherService');
const ChargingService = require('../services/ChargingService');
const CostService = require('../services/CostService');
const TourismService = require('../services/TourismService');
const RAIService = require('../services/RAIService');
const RRSService = require('../services/RRSService');
const { logInfo, logError } = require('../utils/logging');
const { AppError } = require('../utils/errors');
const PreferenceOrchestrator = require('./PreferenceOrchestrator');

const TripOrchestrator = {
  generateTripPlan: async (userId, tripPayload) => {
    try {
      logInfo('TripOrchestrator', 'Initiating End-to-End Trip Generation pipeline');
      
      // 0. Fetch User Preferences to fill gaps
      const userPrefs = await PreferenceOrchestrator.getUserPreferences(userId);
      const targetSoc = tripPayload.target_soc || userPrefs?.default_battery_reserve_pct || 20;
      
      // 1. Route Generation
      const route = await RouteService.getPrimaryRoute(tripPayload.origin, tripPayload.destination);
      
      // 2. Weather Extraction (Using starting lat/lng as stub)
      const weather = await WeatherService.getRouteWeather(
        route.legs[0].start_location.lat, 
        route.legs[0].start_location.lng
      );
      
      // 3. Battery Prediction
      const batteryKwh = BatteryService.calculateSegmentConsumption(
        route.legs[0].distance.value / 1000, 
        200, // Stub: vehicle.base_efficiency_wh_km
        0,   // Stub: elevation
        weather.temperature_c, 
        weather.precipitation_mm > 0
      );
      
      // 4. Charger Recommendation
      const chargers = await ChargingService.getOptimalChargers(
        [[tripPayload.origin.lat, tripPayload.origin.lng]], // Stub polygon
        true
      );
      
      // 5. Cost Estimation
      const cost = CostService.calculateTripCost(batteryKwh, 0.45, 0);
      
      // 6. Tourism Scoring
      const tourism = await TourismService.getPOIsDuringCharge(
        route.legs[0].end_location.lat, 
        route.legs[0].end_location.lng, 
        45, 'MEDIUM', true
      );
      
      // 7. Calculate Range Anxiety Index
      const raiScore = RAIService.generateScore(
        tripPayload.current_soc || 50, 
        50, // distance to next
        4,  // density
        2,  // backup count
        10, // wait mins
        30  // complexity
      );
      
      // 8. Calculate Route Reliability Score
      const rrsScore = RRSService.generateScore(150, 300, 95, 0.6, 8);
      
      // Final Output Assembly
      const finalTripPlan = {
        route,
        weather_conditions: weather,
        energy_required_kwh: batteryKwh,
        recommended_chargers: chargers,
        estimated_cost: cost,
        tourism_recommendations: tourism,
        rai_score: raiScore,
        rrs_score: rrsScore
      };
      
      logInfo('TripOrchestrator', 'Trip Generation successfully completed');
      return finalTripPlan;
      
    } catch (error) {
      logError('TripOrchestrator', 'Fatal error during trip generation pipeline', error);
      throw new AppError('Trip generation pipeline failed', 500, 'ORCHESTRATOR_ERROR');
    }
  }
};

module.exports = TripOrchestrator;
