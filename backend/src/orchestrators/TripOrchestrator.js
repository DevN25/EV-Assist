const RouteService = require('../services/RouteService');
const WeatherService = require('../services/WeatherService');
const CostService = require('../services/CostService');
const ChargingCurveService = require('../services/ChargingCurveService');
const RouteCorridorService = require('../services/RouteCorridorService');
const Vehicle = require('../models/Vehicle');
const { AppError } = require('../utils/errors');

const TripOrchestrator = {
  // Existing method (left for backward compatibility)
  generateTripPlan: async (userId, tripPayload) => {
    throw new Error('generateTripPlan has been deprecated in favor of simulateWizardStep');
  },

  simulateWizardStep: async (userId, tripPayload) => {
    const vehicle = await Vehicle.findById(tripPayload.vehicle_id);
    if (!vehicle) throw new AppError('Vehicle not found', 404);

    const MIN_SAFE_SOC = tripPayload.reserve_soc ?? vehicle.recommendedReserveSOC ?? 15;
    const batteryCapacityKwh = vehicle.effective_battery_capacity_kwh || vehicle.battery_capacity_kwh;
    const efficiencyKwhPerKm = vehicle.efficiency_kwh_per_100km / 100;
    
    let currentSoc = tripPayload.current_soc || 100;
    
    // If the frontend has already selected a specific route from the alternative routes list, use it.
    // Otherwise, fallback to fetching the primary route.
    let primaryRoute;
    if (tripPayload.selected_route) {
       primaryRoute = tripPayload.selected_route;
    } else {
       primaryRoute = await RouteService.getPrimaryRoute(tripPayload.origin, tripPayload.destination);
    }
    
    const distKm = (primaryRoute.legs[0].distance.value) / 1000;
    const durMins = (primaryRoute.legs[0].duration.value) / 60;
    const decodedPath = RouteCorridorService.decodePolyline(primaryRoute.overview_polyline?.points);
    const destPolyIndex = decodedPath.length - 1;

    let currentState = {
      soc: currentSoc,
      elapsedMins: 0,
      polyIndex: 0,
      startTime: tripPayload.planned_start_time ? new Date(tripPayload.planned_start_time) : new Date()
    };

    const journeyPlan = [];
    let isFeasible = true;
    let shortfall = null;
    let warning = null;

    const getIsoTime = (mins) => new Date(currentState.startTime.getTime() + mins * 60000).toISOString();

    journeyPlan.push({ 
      stop_type: 'START', 
      reason: 'Journey Begins', 
      duration_minutes: 0, 
      location: tripPayload.origin,
      arrival_time: getIsoTime(0),
      departure_time: getIsoTime(0)
    });

    const plannedActivities = tripPayload.planned_activities || [];
    // Sort activities by target_time
    plannedActivities.sort((a, b) => {
       const tA = a.target_time.split(':').map(Number);
       const tB = b.target_time.split(':').map(Number);
       return (tA[0]*60+tA[1]) - (tB[0]*60+tB[1]);
    });

    for (let i = 0; i < plannedActivities.length; i++) {
       const act = plannedActivities[i];
       if (!act.venue) continue; // Skip if venue not selected yet

       // Find venue position on route
       const vLat = act.venue.charger?.AddressInfo?.Latitude || act.venue.charger?.lat || act.venue.lat;
       const vLng = act.venue.charger?.AddressInfo?.Longitude || act.venue.charger?.lng || act.venue.lng;
       
       const cPolyIndex = RouteCorridorService.findClosestPolylineIndex(vLat, vLng, decodedPath);
       if (cPolyIndex <= currentState.polyIndex) continue; // Already passed

       const distToVenue = RouteCorridorService.calculateDistanceAlongPolyline(decodedPath, currentState.polyIndex, cPolyIndex);
       const safeRangeKm = ((currentState.soc - MIN_SAFE_SOC) / 100) * batteryCapacityKwh / efficiencyKwhPerKm;

       // 1. Check Battery Shortfall
       if (distToVenue > safeRangeKm) {
          isFeasible = false;
          const failureDist = safeRangeKm;
          const failureMins = (failureDist / distKm) * durMins;
          const failureTime = new Date(currentState.startTime.getTime() + (currentState.elapsedMins + failureMins) * 60000);
          
          let failureLat = decodedPath[currentState.polyIndex][0];
          let failureLng = decodedPath[currentState.polyIndex][1];
          // Approximate shortfall point
          let trackDist = 0;
          for (let j = currentState.polyIndex; j < decodedPath.length - 1; j++) {
             const d = RouteCorridorService.haversineDistance(decodedPath[j][0], decodedPath[j][1], decodedPath[j+1][0], decodedPath[j+1][1]);
             trackDist += d;
             if (trackDist >= failureDist) {
                failureLat = decodedPath[j+1][0];
                failureLng = decodedPath[j+1][1];
                break;
             }
          }

          shortfall = {
             time: failureTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
             reason: 'BATTERY_LOW',
             location: { lat: failureLat, lng: failureLng }
          };
          break;
       }

       // 2. Drive to venue
       const driveMins = (distToVenue / distKm) * durMins;
       
       // 3. Check Night Drive Warning
       const arrivalAtVenueTime = new Date(currentState.startTime.getTime() + (currentState.elapsedMins + driveMins) * 60000);
       if (arrivalAtVenueTime.getHours() >= 22 || arrivalAtVenueTime.getHours() <= 4) {
          if (act.type !== 'HOTEL') {
            // isFeasible = false; // BUG FIX: Do not mark trip as infeasible just because it's a night drive.
            shortfall = {
               time: arrivalAtVenueTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
               reason: 'NIGHT_DRIVE_WARNING',
               location: { lat: vLat, lng: vLng }
            };
            // break;
          }
       }

       journeyPlan.push({ 
          stop_type: 'DRIVE', 
          duration_minutes: Math.floor(driveMins),
          arrival_time: getIsoTime(currentState.elapsedMins),
          departure_time: getIsoTime(currentState.elapsedMins + Math.floor(driveMins))
       });

       currentState.soc -= (distToVenue * efficiencyKwhPerKm / batteryCapacityKwh) * 100;
       currentState.elapsedMins += driveMins;
       currentState.polyIndex = cPolyIndex;

       // 4. Activity Stop (and potential charge)
        let chargeMins = 0;
        let energyAddedKwh = 0;
        
        // Always charge the car if it's parked at a venue with a charger!
        if (act.type === 'CHARGING' || (act.venue && act.venue.charger)) {
           // We are at a charger for 'duration_minutes'
           const powerKw = act.venue.charger?.max_power_kw || 50;
           const currentSoc = currentState.soc;
           
           if (act.duration_minutes && act.duration_minutes > 0) {
              // User specified a fixed duration (e.g. 40 min stop)
              const chargeMath = ChargingCurveService.calculateSocForDuration(vehicle, powerKw, currentSoc, act.duration_minutes, batteryCapacityKwh);
              currentState.soc = chargeMath.final_soc;
              energyAddedKwh = chargeMath.energy_added_kwh;
              chargeMins = act.duration_minutes;
           } else {
              // No duration specified, charge to 100% by default for manual charging stops
              const targetSoc = 100;
              const chargeMath = ChargingCurveService.calculateChargingSession(vehicle, powerKw, currentSoc, targetSoc, batteryCapacityKwh);
              currentState.soc = targetSoc;
              chargeMins = chargeMath.duration_minutes;
              energyAddedKwh = chargeMath.energy_added_kwh;
           }
        }

        const stopDur = Math.max(act.duration_minutes || 0, chargeMins);
        
        journeyPlan.push({ 
           stop_type: act.type, 
           charger: act.venue.charger,
           amenity: act.venue.amenity,
           charging_duration_minutes: chargeMins,
           duration_minutes: stopDur,
           energy_added_kwh: energyAddedKwh,
           reason: act.venue.venue_name,
           arrival_time: getIsoTime(currentState.elapsedMins),
           departure_time: getIsoTime(currentState.elapsedMins + stopDur)
        });

       currentState.elapsedMins += stopDur;
    }

    if (isFeasible) {
       // Drive to destination
       let distToDest = RouteCorridorService.calculateDistanceAlongPolyline(decodedPath, currentState.polyIndex, destPolyIndex);
       let safeRangeKm = ((currentState.soc - MIN_SAFE_SOC) / 100) * batteryCapacityKwh / efficiencyKwhPerKm;
       
       require('fs').appendFileSync('trip_debug.log', `\ndistToDest: ${distToDest}, safeRangeKm: ${safeRangeKm}, soc: ${currentState.soc}, MIN: ${MIN_SAFE_SOC}, cap: ${batteryCapacityKwh}, eff: ${efficiencyKwhPerKm}\n`);

       
       let autoCalibrateFailCount = 0;
       let targetSearchDist = safeRangeKm * 0.9;
       
       while (distToDest > safeRangeKm && autoCalibrateFailCount < 5) {
          
          let searchLat = decodedPath[currentState.polyIndex][0];
          let searchLng = decodedPath[currentState.polyIndex][1];
          
          let tempDist = 0;
          let targetPolyIndex = currentState.polyIndex;
          for (let j = currentState.polyIndex; j < decodedPath.length - 1; j++) {
             tempDist += RouteCorridorService.haversineDistance(decodedPath[j][0], decodedPath[j][1], decodedPath[j+1][0], decodedPath[j+1][1]);
             if (tempDist >= targetSearchDist) {
                searchLat = decodedPath[j+1][0];
                searchLng = decodedPath[j+1][1];
                targetPolyIndex = j + 1;
                break;
             }
          }

          const ChargingService = require('../services/ChargingService');
          const chargers = await ChargingService.getOptimalChargers([[searchLat, searchLng]], true, 30);
          
          let bestCharger = null;
          let bestPolyIndex = -1;

          if (chargers && chargers.length > 0) {
             for (const charger of chargers) {
                 const cLat = charger.latitude || charger.AddressInfo?.Latitude;
                 const cLng = charger.longitude || charger.AddressInfo?.Longitude;
                 if (!cLat || !cLng) continue;
                 
                 const cPolyIndex = RouteCorridorService.findClosestPolylineIndex(cLat, cLng, decodedPath);
                 
                 if (cPolyIndex > currentState.polyIndex && cPolyIndex <= targetPolyIndex + 50) {
                     if (cPolyIndex > bestPolyIndex) {
                         bestPolyIndex = cPolyIndex;
                         bestCharger = charger;
                     }
                 }
             }
          }
          
          if (bestCharger) {
             const distToCharger = RouteCorridorService.calculateDistanceAlongPolyline(decodedPath, currentState.polyIndex, bestPolyIndex);
             const durToCharger = (distToCharger / distKm) * durMins;
             
             journeyPlan.push({ 
                stop_type: 'DRIVE', 
                duration_minutes: Math.floor(durToCharger),
                arrival_time: getIsoTime(currentState.elapsedMins),
                departure_time: getIsoTime(currentState.elapsedMins + Math.floor(durToCharger))
             });

             currentState.soc -= (distToCharger * efficiencyKwhPerKm / batteryCapacityKwh) * 100;
             currentState.polyIndex = bestPolyIndex;
             currentState.elapsedMins += durToCharger;
             
             const powerKw = bestCharger.max_power_kw || 50;
             const targetSoc = 80;
             const chargeMath = ChargingCurveService.calculateChargingSession(vehicle, powerKw, currentState.soc, targetSoc, batteryCapacityKwh);
             
             journeyPlan.push({ 
                stop_type: 'CHARGING', 
                charger: bestCharger,
                charging_duration_minutes: chargeMath.duration_minutes,
                duration_minutes: chargeMath.duration_minutes,
                energy_added_kwh: chargeMath.energy_added_kwh,
                reason: 'Auto-Calibrated Charging Stop',
                arrival_time: getIsoTime(currentState.elapsedMins),
                departure_time: getIsoTime(currentState.elapsedMins + chargeMath.duration_minutes)
             });
             
             currentState.soc = targetSoc;
             currentState.elapsedMins += chargeMath.duration_minutes;
             
             distToDest = RouteCorridorService.calculateDistanceAlongPolyline(decodedPath, currentState.polyIndex, destPolyIndex);
             safeRangeKm = ((currentState.soc - MIN_SAFE_SOC) / 100) * batteryCapacityKwh / efficiencyKwhPerKm;
             targetSearchDist = safeRangeKm * 0.9;
             autoCalibrateFailCount = 0; 
          } else {
             targetSearchDist -= 30;
             autoCalibrateFailCount++;
          }
       }
       
       if (distToDest > safeRangeKm) {
          isFeasible = false;
          const failureDist = safeRangeKm;
          const failureMins = (failureDist / distKm) * durMins;
          const failureTime = new Date(currentState.startTime.getTime() + (currentState.elapsedMins + failureMins) * 60000);
          
          let failureLat = decodedPath[currentState.polyIndex][0];
          let failureLng = decodedPath[currentState.polyIndex][1];
          let trackDist = 0;
          for (let j = currentState.polyIndex; j < decodedPath.length - 1; j++) {
             const d = RouteCorridorService.haversineDistance(decodedPath[j][0], decodedPath[j][1], decodedPath[j+1][0], decodedPath[j+1][1]);
             trackDist += d;
             if (trackDist >= failureDist) {
                failureLat = decodedPath[j+1][0];
                failureLng = decodedPath[j+1][1];
                break;
             }
          }
          shortfall = {
             time: failureTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
             reason: 'BATTERY_LOW',
             location: { lat: failureLat, lng: failureLng }
          };
           
           // If route is NOT feasible, strip any partially-added chargers.
           // Revert back to the single complete drive so the user must select stops manually.
           journeyPlan = [{
              stop_type: 'DRIVE',
              duration_minutes: Math.floor(durMins),
              arrival_time: getIsoTime(0),
              departure_time: getIsoTime(durMins)
           }];
        } else {
          const driveMins = (distToDest / distKm) * durMins;
          
          const arrivalAtDestTime = new Date(currentState.startTime.getTime() + (currentState.elapsedMins + driveMins) * 60000);
          if (arrivalAtDestTime.getHours() >= 22 || arrivalAtDestTime.getHours() <= 4) {
             // isFeasible = false;
             shortfall = {
                time: arrivalAtDestTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                reason: 'NIGHT_DRIVE_WARNING',
                location: { lat: decodedPath[destPolyIndex][0], lng: decodedPath[destPolyIndex][1] }
             };
          } // else removed so journeyPlan.push still runs

          journeyPlan.push({ 
             stop_type: 'DRIVE', 
             duration_minutes: Math.floor(driveMins),
                arrival_time: getIsoTime(currentState.elapsedMins),
                departure_time: getIsoTime(currentState.elapsedMins + Math.floor(driveMins))
             });
             currentState.soc -= (distToDest * efficiencyKwhPerKm / batteryCapacityKwh) * 100;
             currentState.elapsedMins += driveMins;
             
             journeyPlan.push({ 
                stop_type: 'DESTINATION', 
                reason: 'Journey Complete', 
                duration_minutes: 0, 
                location: tripPayload.destination,
                arrival_time: getIsoTime(currentState.elapsedMins),
                departure_time: getIsoTime(currentState.elapsedMins)
             });
          }
    }

    const chargingStops = journeyPlan.filter(s => s.stop_type === 'CHARGING');
    const totalEnergyAdded = chargingStops.reduce((sum, stop) => sum + (stop.energy_added_kwh || 0), 0);
    
    // Estimate charging cost in INR (assuming approx 22 INR per kWh for fast charging in India)
    const chargingCostInr = CostService.calculateTripCost(totalEnergyAdded, 22, 0);

    return {
      status: isFeasible ? 'COMPLETE' : 'NEEDS_STOP',
      is_feasible: isFeasible,
      shortfall: shortfall,
      warnings: warning ? [warning] : [],
      route: primaryRoute,
      journey_plan: journeyPlan,
      predicted_arrival_soc: currentState.soc,
      energy_required_kwh: (distKm * efficiencyKwhPerKm),
      energy_needed_kwh: totalEnergyAdded,
      charging_cost_inr: chargingCostInr,
      total_distance_km: distKm,
      risk_level: isFeasible ? 'LOW' : 'CRITICAL',
      trip_mode: 'interactive',
      minimum_safe_soc: MIN_SAFE_SOC
    };
  }
};

module.exports = TripOrchestrator;
