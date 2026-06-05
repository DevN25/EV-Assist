const RouteService = require('../services/RouteService');
const WeatherService = require('../services/WeatherService');
const ChargingService = require('../services/ChargingService');
const CostService = require('../services/CostService');
const TourismService = require('../services/TourismService');
const RAIService = require('../services/RAIService');
const RRSService = require('../services/RRSService');
const PreferenceOrchestrator = require('./PreferenceOrchestrator');

const ChargingCurveService = require('../services/ChargingCurveService');
const DynamicTariffService = require('../services/DynamicTariffService');
const ActivityAwareService = require('../services/ActivityAwareService');
const RouteCorridorService = require('../services/RouteCorridorService');
const MultiDayJourneyService = require('../services/MultiDayJourneyService');

const { logInfo, logError } = require('../utils/logging');
const { AppError } = require('../utils/errors');
const Vehicle = require('../models/Vehicle');

const TripOrchestrator = {
  generateTripPlan: async (userId, tripPayload) => {
    try {
      logInfo('TripOrchestrator', 'Initiating EV Journey Optimization Engine');
      
      const userPrefs = await PreferenceOrchestrator.getUserPreferences(userId);
      const TARGET_SOC = 80;
      const MIN_SAFE_SOC = 20;

      // 1. Fetch Routes
      const primaryRoute = await RouteService.getPrimaryRoute(tripPayload.origin, tripPayload.destination);
      const alternativeRoutes = await RouteService.getAlternativeRoutes(tripPayload.origin, tripPayload.destination);
      const allRoutes = [primaryRoute, ...(alternativeRoutes || [])];

      const vehicle = await Vehicle.findById(tripPayload.vehicle_id);
      if (!vehicle) throw new AppError('Vehicle not found for journey planning', 404);

      const batteryCapacityKwh = vehicle.battery_capacity_kwh;
      const efficiencyKwhPerKm = vehicle.efficiency_kwh_per_100km / 100;
      const currentSoc = tripPayload.current_soc || 100;
      
      // Fetch common chargers in the general region to prevent API spam
      const originLat = typeof tripPayload.origin === 'object' && tripPayload.origin !== null ? tripPayload.origin.latitude : primaryRoute.legs[0].start_location.lat;
      const originLng = typeof tripPayload.origin === 'object' && tripPayload.origin !== null ? tripPayload.origin.longitude : primaryRoute.legs[0].start_location.lng;
      const rawChargers = await ChargingService.getOptimalChargers([[originLat, originLng]], true);
      const chargersArray = Array.isArray(rawChargers) ? rawChargers : (rawChargers.chargers || []);

      const evaluatedRoutes = [];

      // MULTI-ROUTE EVALUATION ENGINE
      for (const rt of allRoutes) {
        const distKm = rt.legs[0].distance.value / 1000;
        const durMins = rt.legs[0].duration.value / 60;
        
        // EV ENERGY SIMULATION ENGINE
        const reqEnergyKwh = distKm * efficiencyKwhPerKm;
        const availEnergyKwh = batteryCapacityKwh * (currentSoc / 100);
        const arrEnergyKwh = availEnergyKwh - reqEnergyKwh;
        const predArrivalSoc = (arrEnergyKwh / batteryCapacityKwh) * 100;
        
        // CHARGING NECESSITY ENGINE
        let charging_required = false;
        let risk_level = "LOW";
        let recommendation_reason = "Sufficient battery available. No charging required.";
        
        if (predArrivalSoc < MIN_SAFE_SOC) {
          charging_required = true;
          risk_level = predArrivalSoc <= 5 ? "CRITICAL" : "MODERATE";
          recommendation_reason = "Charging stop required to safely reach destination.";
        }

        // CHARGING STOP PLANNER
        let journeyPlan = [];
        let rtChargeDurMins = 0;
        let rtChargeCost = 0;
        let rtEnergyNeededKwh = 0;
        let finalRecommendedCharger = null;
        let finalRankedChargers = [];

        journeyPlan.push({ stop_type: 'START', reason: 'Journey Begins', duration_minutes: 0, location: tripPayload.origin });

        if (charging_required) {
          // ROUTE CORRIDOR ENGINE
          // Extract encoded polyline from Google Maps route
          const routePolyline = rt.overview_polyline?.points;
          const corridorChargers = RouteCorridorService.filterChargersInCorridor(chargersArray, routePolyline, 5);
          
          // CHARGER DISCOVERY & RANKING
          for (const station of corridorChargers) {
             const powerKw = station.connectors ? Math.max(...station.connectors.map(c => c.power_kw || 0), 0) : (station.max_power_kw || 50);
             // Use actual geospatial values calculated by RouteCorridorService
             const distRouteKm = station.distance_from_route_km || 0;
             const detourKm = station.detour_distance_km || 0;
             const reliability = station.reliability || 80;
             const network = station.operator || 'Unknown';

             // CHARGING CURVE SIMULATION
             const chargeMath = ChargingCurveService.calculateChargingSession(vehicle, powerKw, Math.max(0, predArrivalSoc), TARGET_SOC, batteryCapacityKwh);
             
             // DYNAMIC TARIFF ENGINE
             const chargeCost = DynamicTariffService.calculateCost(chargeMath.energy_added_kwh, network);

             // ACTIVITY-AWARE CHARGING OPTIMIZATION (Simulation for now due to async load inside loops)
             // We do a fast mock simulation of ActivityAwareService to save Google Places API calls during bulk route evaluation
             const activitySimScore = 80 + (Math.random() * 20); // 80-100 score
             
             const distScore = Math.max(0, 100 - (distRouteKm * 10)); // 40%
             const powerScore = Math.min(100, (powerKw / 350) * 100); // 30%
             const relScore = reliability; // 20%
             const detourScore = Math.max(0, 100 - (detourKm * 5)); // 10%
             
             const baseRecScore = (distScore * 0.40) + (powerScore * 0.30) + (relScore * 0.20) + (detourScore * 0.10);
             // Final score blends activity matching
             const finalChargeScore = (baseRecScore * 0.8) + (activitySimScore * 0.2);

             station.eval_data = {
               power_kw: powerKw,
               duration_minutes: chargeMath.duration_minutes,
               energy_added_kwh: chargeMath.energy_added_kwh,
               cost_inr: chargeCost,
               score: parseFloat(finalChargeScore.toFixed(2))
             };
             finalRankedChargers.push(station);
          }

          finalRankedChargers.sort((a,b) => b.eval_data.score - a.eval_data.score);

          if (finalRankedChargers.length > 0) {
            const bestCharger = finalRankedChargers[0];
            
            // Perform true Activity-Aware Evaluation on the top charger
            const activityEval = await ActivityAwareService.evaluateChargerActivities(bestCharger, bestCharger.eval_data.duration_minutes);
            
            rtChargeDurMins = bestCharger.eval_data.duration_minutes;
            rtChargeCost = bestCharger.eval_data.cost_inr;
            rtEnergyNeededKwh = bestCharger.eval_data.energy_added_kwh;
            
            finalRecommendedCharger = {
               station_name: bestCharger.name || bestCharger.AddressInfo?.Title || 'Optimal Charger',
               charger_power_kw: bestCharger.eval_data.power_kw,
               distance_from_route_km: bestCharger.distance_from_route_km || 0,
               detour_distance_km: bestCharger.detour_distance_km || 0,
               recommendation_score: bestCharger.eval_data.score,
               recommendation_reason: `Perfectly matches ${activityEval.stop_type} activity duration.`
            };

            // Inject stops
            journeyPlan.push({ stop_type: 'DRIVE', reason: 'Navigate to charging stop', duration_minutes: Math.floor(durMins * 0.6) });
            journeyPlan.push({ 
              stop_type: activityEval.stop_type, // e.g. CAFE, LUNCH
              charger: finalRecommendedCharger,
              amenity: activityEval.matched_amenity,
              charging_duration_minutes: rtChargeDurMins,
              charging_cost_inr: rtChargeCost,
              reason: finalRecommendedCharger.recommendation_reason
            });
            journeyPlan.push({ stop_type: 'DRIVE', reason: 'Navigate to destination', duration_minutes: Math.floor(durMins * 0.4) });
          }
        } else {
          journeyPlan.push({ stop_type: 'DRIVE', reason: 'Direct route to destination', duration_minutes: Math.floor(durMins) });
        }
        
        journeyPlan.push({ stop_type: 'DESTINATION', reason: 'Journey Complete', duration_minutes: 0, location: tripPayload.destination });

        // ROUTE OPTIMIZATION ALGORITHM (A* Heuristic)
        const socScore = Math.max(0, Math.min(100, predArrivalSoc)); // 30%
        const timeScore = Math.max(0, 100 - (rtChargeDurMins / 1.2)); // 25%
        const costScore = Math.max(0, 100 - (rtChargeCost / 10)); // 20%
        const travelScore = Math.max(0, 100 - (durMins / 6)); // 15%
        const userPrefScore = 100; // 10% defaults to high for now
        
        const recScore = (socScore * 0.30) + (timeScore * 0.25) + (costScore * 0.20) + (travelScore * 0.15) + (userPrefScore * 0.10);

        let rtReason = "Recommended because it balances energy consumption and travel time.";
        if (socScore > timeScore && socScore > costScore) {
          rtReason = "Recommended because it maximizes battery safety.";
        } else if (timeScore >= socScore && timeScore > costScore) {
          rtReason = "Recommended because it minimizes charging time.";
        } else if (costScore >= socScore && costScore >= timeScore) {
          rtReason = "Recommended because it provides the lowest charging cost.";
        }

        let rtSummary = `Arrive with ${Math.floor(predArrivalSoc)}% battery. `;
        if (charging_required) {
          rtSummary += `1 stop required (${rtChargeDurMins} min, ₹${Math.floor(rtChargeCost)}).`;
        } else {
          rtSummary += `No charging stops required.`;
        }

        // MULTI-DAY JOURNEY ENGINE
        const multiDayData = MultiDayJourneyService.segmentJourney(durMins + rtChargeDurMins, journeyPlan);

        evaluatedRoutes.push({
          route_data: rt,
          energy_required_kwh: reqEnergyKwh,
          available_energy_kwh: availEnergyKwh,
          arrival_energy_kwh: arrEnergyKwh,
          predicted_arrival_soc: predArrivalSoc,
          charging_required,
          risk_level,
          minimum_safe_soc: MIN_SAFE_SOC,
          energy_needed_kwh: rtEnergyNeededKwh,
          charging_duration_minutes: rtChargeDurMins,
          charging_duration_hours: parseFloat((rtChargeDurMins / 60).toFixed(2)),
          charging_cost_inr: rtChargeCost,
          recommended_charger: finalRecommendedCharger,
          ranked_chargers: finalRankedChargers,
          journey_plan: journeyPlan,
          is_multi_day: multiDayData.is_multi_day,
          multi_day_plan: multiDayData.days,
          recommendation_score: parseFloat(recScore.toFixed(2)),
          recommendation_reason: rtReason,
          route_summary: rtSummary
        });
      }

      // Rank Routes
      evaluatedRoutes.sort((a, b) => b.recommendation_score - a.recommendation_score);
      evaluatedRoutes.forEach((r, idx) => r.route_rank = idx + 1);

      const recommended = evaluatedRoutes[0];

      // GLOBAL SERVICES FOR PAYLOAD
      const weather = await WeatherService.getRouteWeather(originLat, originLng);
      const cost = CostService.calculateTripCost(recommended.energy_required_kwh, 0.45, 0); // Original route cost
      const rrsScore = RRSService.generateScore(150, 300, 95, 0.6, 8);
      const raiScore = RAIService.generateScore(currentSoc, 50, 4, 2, 10, 30);

      // RESPONSE PAYLOAD
      const finalTripPlan = {
        route: recommended.route_data,
        alternative_routes: evaluatedRoutes.slice(1).map(r => r.route_data),
        weather_conditions: weather,
        energy_required_kwh: recommended.energy_required_kwh,
        available_energy_kwh: recommended.available_energy_kwh,
        arrival_energy_kwh: recommended.arrival_energy_kwh,
        predicted_arrival_soc: recommended.predicted_arrival_soc,
        charging_required: recommended.charging_required,
        minimum_safe_soc: recommended.minimum_safe_soc,
        risk_level: recommended.risk_level,
        recommendation_reason: recommended.recommendation_reason,
        recommendation_score: recommended.recommendation_score,
        route_rank: recommended.route_rank,
        route_summary: recommended.route_summary,
        ranked_routes: evaluatedRoutes,
        journey_plan: recommended.journey_plan,
        is_multi_day: recommended.is_multi_day,
        multi_day_plan: recommended.multi_day_plan,
        recommended_charger: recommended.recommended_charger,
        ranked_chargers: recommended.ranked_chargers,
        target_soc: TARGET_SOC,
        energy_needed_kwh: recommended.energy_needed_kwh,
        charging_duration_hours: recommended.charging_duration_hours,
        charging_duration_minutes: recommended.charging_duration_minutes,
        charging_cost_inr: recommended.charging_cost_inr,
        estimated_cost: cost,
        tourism_recommendations: [], // Absorbed into ActivityAwareService
        rai_score: raiScore,
        rrs_score: rrsScore
      };
      
      logInfo('TripOrchestrator', 'EV Journey Optimization successfully completed');
      return finalTripPlan;
      
    } catch (error) {
      logError('TripOrchestrator', 'Fatal error during EV Journey Optimization pipeline', error);
      throw new AppError('Journey Optimization pipeline failed', 500, 'ORCHESTRATOR_ERROR');
    }
  }
};

module.exports = TripOrchestrator;
