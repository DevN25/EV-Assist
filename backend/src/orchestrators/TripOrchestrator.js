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
const FuzzyAHPService = require('../services/FuzzyAHPService');
const TopsisService = require('../services/TopsisService');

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
      
      const originLat = typeof tripPayload.origin === 'object' && tripPayload.origin !== null ? tripPayload.origin.latitude : primaryRoute.legs[0].start_location.lat;
      const originLng = typeof tripPayload.origin === 'object' && tripPayload.origin !== null ? tripPayload.origin.longitude : primaryRoute.legs[0].start_location.lng;

      // DECODED ROUTE CORRIDOR SAMPLING (PHASE 4A.3 FIX)
      // Instead of querying just the origin, we sample the route polyline every ~50km to fetch chargers for the entire journey.
      const routePolyline = primaryRoute.overview_polyline?.points;
      const decodedPath = RouteCorridorService.decodePolyline(routePolyline);
      
      const sampleIntervalKm = 50;
      let chargersArray = [];
      let uniqueChargerIds = new Set();
      let accumulatedDistKm = 0;
      let nextSampleTargetKm = 0;
      const pointsToSample = [decodedPath[0]];

      for (let i = 1; i < decodedPath.length; i++) {
         const dist = RouteCorridorService.haversineDistance(
             decodedPath[i-1][0], decodedPath[i-1][1], 
             decodedPath[i][0], decodedPath[i][1]
         );
         accumulatedDistKm += dist;
         
         if (accumulatedDistKm >= nextSampleTargetKm) {
             pointsToSample.push(decodedPath[i]);
             nextSampleTargetKm += sampleIntervalKm;
         }
      }
      
      // Ensure destination is sampled if far enough from last sample
      if (accumulatedDistKm > nextSampleTargetKm - sampleIntervalKm + 10) {
         pointsToSample.push(decodedPath[decodedPath.length - 1]);
      }
      
      for (const pt of pointsToSample) {
         try {
            const rawChargers = await ChargingService.getOptimalChargers([[pt[0], pt[1]]], true);
            const chunk = Array.isArray(rawChargers) ? rawChargers : (rawChargers.chargers || []);
            for (const charger of chunk) {
               const uuid = charger.uuid || charger.ID;
               if (uuid && !uniqueChargerIds.has(uuid)) {
                   uniqueChargerIds.add(uuid);
                   chargersArray.push(charger);
               }
            }
         } catch (err) {
            logError('TripOrchestrator', `Failed to fetch chargers for sample point [${pt[0]}, ${pt[1]}]`, err);
         }
      }
      logInfo('TripOrchestrator', `Aggregated ${chargersArray.length} unique chargers along the route corridor.`);

      const evaluatedRoutes = [];

      // MULTI-ROUTE EVALUATION ENGINE
      for (const rt of allRoutes) {
        const distKm = rt.legs[0].distance.value / 1000;
        const durMins = rt.legs[0].duration.value / 60;
        
        // EV ENERGY SIMULATION ENGINE
        const reqEnergyKwh = distKm * efficiencyKwhPerKm;
        const availEnergyKwh = batteryCapacityKwh * (currentSoc / 100);
        let arrEnergyKwh = availEnergyKwh - reqEnergyKwh;
        let predArrivalSoc = (arrEnergyKwh / batteryCapacityKwh) * 100;
        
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

        // MULTI-HOP ENGINE SETUP (Polyline-Constrained Multi-Hop EV Journey Planning)
        const routePolyline = rt.overview_polyline?.points;
        const decodedPath = RouteCorridorService.decodePolyline(routePolyline);
        const destPolyIndex = decodedPath.length - 1;

        let currentState = {
          lat: originLat,
          lng: originLng,
          soc: currentSoc,
          elapsedMins: 0,
          dayElapsedMins: 0,
          polyIndex: 0,
          dayCounter: 1
        };

        let hopCount = 0;
        const MAX_HOPS = 10;
        const visitedChargers = new Set();
        let isRouteFeasible = true;

        while (currentState.polyIndex < destPolyIndex) {
          if (hopCount >= MAX_HOPS) {
             risk_level = "CRITICAL";
             recommendation_reason = "Journey exceeds maximum hop safety limit (10). Route marked infeasible.";
             isRouteFeasible = false;
             break;
          }

          const distToDest = RouteCorridorService.calculateDistanceAlongPolyline(decodedPath, currentState.polyIndex, destPolyIndex);
          const safeRangeKm = ((currentState.soc - MIN_SAFE_SOC) / 100) * batteryCapacityKwh / efficiencyKwhPerKm;

          if (safeRangeKm >= distToDest) {
            // Can safely reach destination
            const driveMins = (distToDest / distKm) * durMins;
            journeyPlan.push({ stop_type: 'DRIVE', reason: 'Navigate to destination', duration_minutes: Math.floor(driveMins) });
            currentState.soc -= (distToDest * efficiencyKwhPerKm / batteryCapacityKwh) * 100;
            currentState.elapsedMins += driveMins;
            break;
          }

          charging_required = true;

          // ROUTE CORRIDOR ENGINE
          const corridorChargers = RouteCorridorService.filterChargersInCorridor(chargersArray, routePolyline, 5);
          
          const reachableChargers = corridorChargers.filter(station => {
             const uuid = station.uuid || station.ID;
             if (visitedChargers.has(uuid)) return false;
             
             const cLat = station.AddressInfo?.Latitude || station.lat;
             const cLng = station.AddressInfo?.Longitude || station.lng;
             const cPolyIndex = RouteCorridorService.findClosestPolylineIndex(cLat, cLng, decodedPath);
             
             // Must be strictly forward progression along polyline
             if (cPolyIndex <= currentState.polyIndex) return false;

             const distToCharger = RouteCorridorService.calculateDistanceAlongPolyline(decodedPath, currentState.polyIndex, cPolyIndex);
             // Must be reachable
             if (distToCharger > safeRangeKm) return false;

             station._polyIndex = cPolyIndex;
             station._distFromCurrent = distToCharger;
             return true;
          });

          if (reachableChargers.length === 0) {
             risk_level = "CRITICAL";
             recommendation_reason = `No reachable chargers found from current position (SOC: ${Math.floor(currentState.soc)}%). Route marked infeasible.`;
             isRouteFeasible = false;
             break;
          }

          // OVERNIGHT TOPSIS MODE DETECTION
          const estDriveToNextMins = (reachableChargers[0]._distFromCurrent / distKm) * durMins;
          const isOvernightRequired = (currentState.dayElapsedMins + estDriveToNextMins >= 480);
          
          // CANDIDATE GENERATION LAYER
          const generatedCandidates = [];
          for (const station of reachableChargers) {
             const powerKw = station.connectors ? Math.max(...station.connectors.map(c => c.power_kw || 0), 0) : (station.max_power_kw || 50);
             const detourKm = station.detour_distance_km || 0;
             const reliability = station.reliability || 80;
             const network = station.operator || 'Unknown';
             const isOperational = station.StatusType?.IsOperational === true ? 100 : (station.StatusType?.IsOperational === false ? 0 : 80);

             const powerScore = Math.min(100, (powerKw / 350) * 100);
             const detourScore = Math.max(0, 100 - (detourKm * 5));
             const operationalScore = isOperational;

             const candidateGenerationScore = (0.50 * powerScore) + (0.30 * detourScore) + (0.20 * operationalScore);

             const socConsumed = (station._distFromCurrent * efficiencyKwhPerKm / batteryCapacityKwh) * 100;
             const arrSoc = Math.max(0, currentState.soc - socConsumed);
             const targetSocForThisHop = isOvernightRequired ? 90 : TARGET_SOC;

             const chargeMath = ChargingCurveService.calculateChargingSession(vehicle, powerKw, arrSoc, targetSocForThisHop, batteryCapacityKwh);
             const chargeCost = DynamicTariffService.calculateCost(chargeMath.energy_added_kwh, network);

             generatedCandidates.push({
               station, powerKw, detourKm, reliability, chargeMath, chargeCost, arrSoc, targetSocForThisHop,
               candidate_generation_score: parseFloat(candidateGenerationScore.toFixed(2))
             });
          }

          generatedCandidates.sort((a, b) => b.candidate_generation_score - a.candidate_generation_score);
          const topCandidates = generatedCandidates.slice(0, 10);

          // ACTIVITY DISCOVERY LAYER
          const journeyStopCandidates = [];
          for (const cand of topCandidates) {
            const activityEval = await ActivityAwareService.evaluateChargerActivities(cand.station, cand.chargeMath.duration_minutes);
            
            let finalStopType = activityEval.stop_type;
            if (isOvernightRequired && activityEval.matched_amenity?.type === 'HOTEL') {
               finalStopType = 'HOTEL';
            }

            journeyStopCandidates.push({
              stop_type: finalStopType,
              charger: {
                station_name: cand.station.name || cand.station.AddressInfo?.Title || 'Optimal Charger',
                charger_power_kw: cand.powerKw,
                distance_from_route_km: cand.station.distance_from_route_km || 0,
                detour_distance_km: cand.detourKm,
              },
              amenity: activityEval.matched_amenity,
              arrival_soc_at_charger: cand.arrSoc,
              charging_duration: cand.chargeMath.duration_minutes,
              charging_cost: cand.chargeCost,
              activity_match_score: activityEval.activity_match_score,
              detour_distance: cand.detourKm,
              reliability_score: cand.reliability,
              energy_added_kwh: cand.chargeMath.energy_added_kwh,
              candidate_generation_score: cand.candidate_generation_score,
              _stationRef: cand.station,
              _targetSoc: cand.targetSocForThisHop
            });
          }

          // FUZZY AHP WEIGHTS (Dynamic Override)
          const fuzzyAHPResult = FuzzyAHPService.generateWeights(isOvernightRequired ? 'OVERNIGHT' : (tripPayload.trip_mode || 'BALANCED'));
          
          // TOPSIS RANKING ENGINE
          const rankedJourneyStops = TopsisService.rankCandidates(journeyStopCandidates, fuzzyAHPResult.weights);

          if (rankedJourneyStops.length > 0) {
            const bestStop = rankedJourneyStops[0];
            const driveMins = (bestStop._stationRef._distFromCurrent / distKm) * durMins;

            visitedChargers.add(bestStop._stationRef.uuid || bestStop._stationRef.ID);

            rtChargeDurMins += bestStop.charging_duration;
            rtChargeCost += bestStop.charging_cost;
            rtEnergyNeededKwh += bestStop.energy_added_kwh;
            finalRankedChargers.push(...rankedJourneyStops);
            
            const recCharger = {
               ...bestStop.charger,
               recommendation_score: bestStop.topsis_score,
               recommendation_reason: `TOPSIS Rank #1 (Hop ${hopCount+1}). Stop Type: ${bestStop.stop_type}. Match: ${bestStop.activity_match_score}%`
            };

            if (hopCount === 0) finalRecommendedCharger = recCharger;

            journeyPlan.push({ stop_type: 'DRIVE', reason: `Navigate to Hop ${hopCount+1}`, duration_minutes: Math.floor(driveMins) });
            journeyPlan.push({ 
              stop_type: bestStop.stop_type, 
              charger: recCharger,
              amenity: bestStop.amenity,
              charging_duration_minutes: bestStop.charging_duration,
              charging_cost_inr: bestStop.charging_cost,
              reason: recCharger.recommendation_reason,
              day_index: currentState.dayCounter
            });

            // UPDATE STATE
            currentState.soc = bestStop._targetSoc;
            currentState.lat = bestStop._stationRef.AddressInfo?.Latitude || bestStop._stationRef.lat;
            currentState.lng = bestStop._stationRef.AddressInfo?.Longitude || bestStop._stationRef.lng;
            currentState.polyIndex = bestStop._stationRef._polyIndex;
            currentState.elapsedMins += (driveMins + bestStop.charging_duration);
            
            if (isOvernightRequired || bestStop.stop_type === 'HOTEL') {
              currentState.dayCounter++;
              currentState.dayElapsedMins = 0;
            } else {
              currentState.dayElapsedMins += (driveMins + bestStop.charging_duration);
            }
            
            hopCount++;
          } else {
             risk_level = "CRITICAL";
             recommendation_reason = "TOPSIS failed to rank candidates. Route marked infeasible.";
             isRouteFeasible = false;
             break;
          }
        }
        
        arrEnergyKwh = availEnergyKwh + rtEnergyNeededKwh - reqEnergyKwh;
        predArrivalSoc = (arrEnergyKwh / batteryCapacityKwh) * 100;

        if (predArrivalSoc < MIN_SAFE_SOC && isRouteFeasible) {
           isRouteFeasible = false;
           risk_level = "CRITICAL";
        }
        
        journeyPlan.push({ stop_type: 'DESTINATION', reason: 'Journey Complete', duration_minutes: 0, location: tripPayload.destination });

        // ROUTE OPTIMIZATION ALGORITHM (A* Heuristic)
        const socScore = Math.max(0, Math.min(100, predArrivalSoc)); // 30%
        const timeScore = Math.max(0, 100 - (rtChargeDurMins / 1.2)); // 25%
        const costScore = Math.max(0, 100 - (rtChargeCost / 10)); // 20%
        const travelScore = Math.max(0, 100 - (durMins / 6)); // 15%
        const userPrefScore = 100; // 10% defaults to high for now
        
        let recScore = (socScore * 0.30) + (timeScore * 0.25) + (costScore * 0.20) + (travelScore * 0.15) + (userPrefScore * 0.10);
        
        if (!isRouteFeasible) {
           recScore = -9999;
        }

        let rtReason = "Recommended because it balances energy consumption and travel time.";
        if (!isRouteFeasible) {
          rtReason = "Route marked infeasible due to lack of reachable chargers or insufficient arrival SOC.";
        } else if (socScore > timeScore && socScore > costScore) {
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
          recommended_journey_stop: finalRecommendedCharger, // TOPSIS rank 1
          ranked_journey_stops: finalRankedChargers, // TOPSIS array
          topsis_score: finalRecommendedCharger?.recommendation_score || 0,
          journey_plan: journeyPlan,
          is_multi_day: multiDayData.is_multi_day,
          multi_day_plan: multiDayData.days,
          recommendation_score: parseFloat(recScore.toFixed(2)),
          recommendation_reason: rtReason,
          route_summary: rtSummary,
          isRouteFeasible: isRouteFeasible
        });
      }

      // Filter Infeasible Routes
      const feasibleRoutes = evaluatedRoutes.filter(route => route.isRouteFeasible === true);
      
      // Fallback: If ALL routes are infeasible, just return the evaluatedRoutes (they will have negative scores if penalized, or just rank them anyway but they'll be CRITICAL)
      const routesToRank = feasibleRoutes.length > 0 ? feasibleRoutes : evaluatedRoutes;

      // Rank Routes
      routesToRank.sort((a, b) => b.recommendation_score - a.recommendation_score);
      routesToRank.forEach((r, idx) => r.route_rank = idx + 1);

      const recommended = routesToRank[0];

      // GLOBAL SERVICES FOR PAYLOAD
      const weather = await WeatherService.getRouteWeather(originLat, originLng);
      const cost = CostService.calculateTripCost(recommended.energy_required_kwh, 0.45, 0); // Original route cost
      const rrsScore = RRSService.generateScore(150, 300, 95, 0.6, 8);
      const raiScore = RAIService.generateScore(currentSoc, 50, 4, 2, 10, 30);

      // RESPONSE PAYLOAD
      const finalTripPlan = {
        route: recommended.route_data,
        alternative_routes: routesToRank.slice(1).map(r => r.route_data),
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
        ranked_routes: routesToRank,
        journey_plan: recommended.journey_plan,
        is_multi_day: recommended.is_multi_day,
        multi_day_plan: recommended.multi_day_plan,
        recommended_charger: recommended.recommended_charger,
        ranked_chargers: recommended.ranked_chargers,
        recommended_journey_stop: recommended.recommended_journey_stop,
        ranked_journey_stops: recommended.ranked_journey_stops,
        topsis_score: recommended.topsis_score,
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
