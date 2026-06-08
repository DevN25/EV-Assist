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
    
    const primaryRoute = await RouteService.getPrimaryRoute(tripPayload.origin, tripPayload.destination);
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
            isFeasible = false;
            shortfall = {
               time: arrivalAtVenueTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
               reason: 'NIGHT_DRIVE_WARNING',
               location: { lat: vLat, lng: vLng }
            };
            break;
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
       if (act.venue.charger) {
          const powerKw = act.venue.charger.max_power_kw || 50;
          const targetSoc = act.type === 'HOTEL' ? 100 : Math.max(80, currentState.soc + 20);
          const chargeMath = ChargingCurveService.calculateChargingSession(vehicle, powerKw, currentState.soc, targetSoc, batteryCapacityKwh);
          chargeMins = chargeMath.duration_minutes;
          currentState.soc = targetSoc;
       }

       const stopDur = Math.max(act.duration_minutes || 0, chargeMins);
       
       journeyPlan.push({ 
          stop_type: act.type, 
          charger: act.venue.charger,
          amenity: act.venue.amenity,
          charging_duration_minutes: chargeMins,
          duration_minutes: stopDur,
          reason: act.venue.venue_name,
          arrival_time: getIsoTime(currentState.elapsedMins),
          departure_time: getIsoTime(currentState.elapsedMins + stopDur)
       });

       currentState.elapsedMins += stopDur;
    }

    if (isFeasible) {
       // Drive to destination
       const distToDest = RouteCorridorService.calculateDistanceAlongPolyline(decodedPath, currentState.polyIndex, destPolyIndex);
       const safeRangeKm = ((currentState.soc - MIN_SAFE_SOC) / 100) * batteryCapacityKwh / efficiencyKwhPerKm;
       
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
       } else {
          const driveMins = (distToDest / distKm) * durMins;
          
          const arrivalAtDestTime = new Date(currentState.startTime.getTime() + (currentState.elapsedMins + driveMins) * 60000);
          if (arrivalAtDestTime.getHours() >= 22 || arrivalAtDestTime.getHours() <= 4) {
             isFeasible = false;
             shortfall = {
                time: arrivalAtDestTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                reason: 'NIGHT_DRIVE_WARNING',
                location: { lat: decodedPath[destPolyIndex][0], lng: decodedPath[destPolyIndex][1] }
             };
          } else {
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
    }

    return {
      status: isFeasible ? 'COMPLETE' : 'NEEDS_STOP',
      is_feasible: isFeasible,
      shortfall: shortfall,
      warnings: warning ? [warning] : [],
      route: primaryRoute,
      journey_plan: journeyPlan,
      predicted_arrival_soc: currentState.soc,
      energy_required_kwh: (distKm * efficiencyKwhPerKm),
      total_distance_km: distKm,
      risk_level: isFeasible ? 'LOW' : 'CRITICAL',
      trip_mode: 'interactive'
    };
  }
};

module.exports = TripOrchestrator;
