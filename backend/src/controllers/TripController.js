const TripOrchestrator = require('../orchestrators/TripOrchestrator');
const ReplanningOrchestrator = require('../orchestrators/ReplanningOrchestrator');
const { successResponse } = require('../utils/response');
const Trip = require('../models/Trip');

const TripController = {
  simulateStep: async (req, res, next) => {
    try {
      const simResult = await TripOrchestrator.simulateWizardStep(req.user.id, req.body);
      return successResponse(res, simResult, 200);
    } catch (error) {
      next(error);
    }
  },

  getEvaluatedOptions: async (req, res, next) => {
    try {
      const RouteService = require('../services/RouteService');
      const { origin, destination, planned_start_time } = req.body;
      
      // 1. Fetch physical routes and evaluate traffic/elevation
      const evaluatedRoutes = await RouteService.getEvaluatedAlternativeRoutes(origin, destination, planned_start_time);
      
      // 2. Run EV routing for each distinct option
      const options = await Promise.all(evaluatedRoutes.map(async (option) => {
         // Create a modified payload for this specific route and mode
         const payload = {
            ...req.body,
            optimization_mode: option.internal_mode,
            selected_route: option.route
         };
         
         try {
           const simResult = await TripOrchestrator.simulateWizardStep(req.user.id, payload);
           return {
             ...option,
             evPlan: simResult
           };
         } catch (e) {
           console.error("Failed to simulate option:", e);
           return null;
         }
      }));
      
      const validOptions = options.filter(opt => opt !== null && opt.evPlan);

      if (validOptions.length === 0) {
         return res.status(400).json({ success: false, message: 'Failed to simulate routes.' });
      }
      
      return successResponse(res, validOptions, 200);
    } catch (error) {
      next(error);
    }
  },

  createTripPlan: async (req, res, next) => {
    try {
      // 1. If it's a wizard simulation step (simulate-step API logic)
      if (req.body.is_wizard_step) {
         const simResult = await TripOrchestrator.simulateWizardStep(req.user.id, req.body);
         return successResponse(res, simResult, 200);
      }

      // 2. Final save (after wizard is COMPLETE)
      const tripPlan = await TripOrchestrator.simulateWizardStep(req.user.id, req.body);
      if (!tripPlan.is_feasible) {
         return res.status(400).json({ success: false, message: 'Route is not feasible. Please add stops.', shortfall: tripPlan.shortfall });
      }

      const mappedOrigin = typeof req.body.origin === 'object' ? req.body.origin.displayName || req.body.origin.address : req.body.origin;
      const mappedDestination = typeof req.body.destination === 'object' ? req.body.destination.displayName || req.body.destination.address : req.body.destination;
      
      const tripDoc = await Trip.create({
        user_id: req.user.id,
        vehicle_id: req.body.vehicle_id,
        origin: mappedOrigin,
        destination: mappedDestination,
        route_polyline: tripPlan.route?.overview_polyline?.points || '',
        total_distance_km: tripPlan.total_distance_km,
        rrs_score: tripPlan.rrs_score || 100,
        current_rai_score: 100,
        energy_required_kwh: tripPlan.energy_required_kwh,
        predicted_arrival_soc: tripPlan.predicted_arrival_soc,
        risk_level: tripPlan.risk_level,
        minimum_safe_soc: tripPlan.minimum_safe_soc || req.body.reserve_soc || 10,
        journey_plan: tripPlan.journey_plan,
        trip_mode: 'interactive',
        planned_start_time: req.body.planned_start_time,
        planned_activities: req.body.planned_activities,
        is_route_feasible: true,
        charging_cost_inr: tripPlan.charging_cost_inr,
        energy_needed_kwh: tripPlan.energy_needed_kwh,
        charging_stops: [] 
      });

      const responsePayload = {
        ...tripDoc.toObject(),
        route: tripPlan.route,
        journey_plan: tripPlan.journey_plan,
        status: 'COMPLETE'
      };
      
      return successResponse(res, responsePayload, 201);
    } catch (error) {
      next(error);
    }
  },

  suggestVenues: async (req, res, next) => {
    try {
      const { route_polyline, start_time, target_time, stop_type, dist_km, dur_mins } = req.body;
      const RouteCorridorService = require('../services/RouteCorridorService');
      const ChargingService = require('../services/ChargingService');
      const ActivityAwareService = require('../services/ActivityAwareService');

      // 1. Calculate time delta with robust format handling (e.g., '09:21 am', '09:21', ISO)
      const sDate = new Date(start_time);
      const startMinutes = (isNaN(sDate.getTime()) ? new Date() : sDate).getHours() * 60 + (isNaN(sDate.getTime()) ? new Date() : sDate).getMinutes();
      
      const parseTimeToMinutes = (tStr) => {
        if (!tStr) return startMinutes + 60;
        const m = String(tStr).trim().match(/^(\d{1,2}):(\d{2})(?:\s*([ap]m))?$/i);
        if (m) {
          let h = parseInt(m[1], 10);
          const mins = parseInt(m[2], 10);
          const mer = m[3]?.toLowerCase();
          if (mer === 'pm' && h < 12) h += 12;
          if (mer === 'am' && h === 12) h = 0;
          return h * 60 + mins;
        }
        const d = new Date(tStr);
        if (!isNaN(d.getTime())) return d.getHours() * 60 + d.getMinutes();
        return startMinutes + 60;
      };

      let targetMinutes = parseTimeToMinutes(target_time);
      if (targetMinutes < startMinutes) targetMinutes += 24 * 60; // Cross midnight
      const elapsedMins = targetMinutes - startMinutes;
      
      // 2. Estimate distance along polyline
      const speedKmPerMin = (dist_km && dur_mins) ? (dist_km / dur_mins) : 1.0;
      const targetDistanceKm = Math.max(5, speedKmPerMin * elapsedMins);

      // 3. Get coordinate at distance
      const decodedPath = RouteCorridorService.decodePolyline(route_polyline);
      let currentDist = 0;
      let targetPoint = decodedPath[0];
      let targetPolyIndex = 0;

      for (let i = 0; i < decodedPath.length - 1; i++) {
        const p1 = decodedPath[i];
        const p2 = decodedPath[i + 1];
        const segDist = RouteCorridorService.haversineDistance(p1[0], p1[1], p2[0], p2[1]);
        currentDist += segDist;
        if (currentDist >= targetDistanceKm) {
          targetPoint = p2;
          targetPolyIndex = i + 1;
          break;
        }
      }

      // 4. Find chargers near this point (initial radius 30km mapped from point array)
      let allChargers = await ChargingService.getOptimalChargers([[targetPoint[0], targetPoint[1]]], true, 30);
      
      // If we found fewer than 5 active chargers in this rural/sparse area, expand the net to 80km!
      if (allChargers.length < 5) {
         console.log(`[TripController] Only found ${allChargers.length} chargers within 30km. Expanding search to 80km!`);
         const expandedChargers = await ChargingService.getOptimalChargers([[targetPoint[0], targetPoint[1]]], true, 80);
         // The service already sorts by heuristic, so we just take the expanded list
         allChargers = expandedChargers;
      }
      // 5. Evaluate amenities
      const candidates = [];
      const usedAmenityNames = new Set();
      const topChargers = allChargers.slice(0, 5); // Limit to 5 to prevent timeouts
      for (const charger of topChargers) {
        const activityEval = await ActivityAwareService.evaluateChargerActivities(charger, 60);
        
        let matchedAmenity = activityEval.matched_amenity;
        let matchedStopType = activityEval.stop_type;
        
        if (activityEval.amenities && activityEval.amenities.length > 0) {
           const uniqueAmenity = activityEval.amenities.find(a => !usedAmenityNames.has(a.name));
           if (uniqueAmenity) {
             matchedAmenity = uniqueAmenity;
             usedAmenityNames.add(uniqueAmenity.name);
             if (matchedAmenity.type === 'CAFE') matchedStopType = 'CAFE';
             if (matchedAmenity.type === 'RESTAURANT') matchedStopType = 'RESTAURANT';
             if (matchedAmenity.type === 'MALL') matchedStopType = 'MALL';
             if (matchedAmenity.type === 'HOTEL') matchedStopType = 'HOTEL';
             if (matchedAmenity.type === 'TOURIST_ATTRACTION') matchedStopType = 'TOURISM';
           } else if (matchedAmenity) {
             usedAmenityNames.add(matchedAmenity.name); // Add it anyway if no unique alternatives exist
           }
        }
        
        let isMatch = stop_type === 'ANY';
        if (!isMatch) {
           if (stop_type === 'MEAL' && (matchedStopType === 'RESTAURANT' || matchedStopType === 'CAFE')) isMatch = true;
           if (stop_type === 'HOTEL' && matchedStopType === 'HOTEL') isMatch = true;
           if (stop_type === 'SCENIC' && matchedStopType === 'TOURIST_ATTRACTION') isMatch = true;
           if (stop_type === 'SHOPPING' && matchedStopType === 'MALL') isMatch = true;
           if (stop_type === 'REST' && matchedStopType === 'REST_AREA') isMatch = true;
           if (stop_type === matchedStopType) isMatch = true;
        }

        if (isMatch) {
          candidates.push({
            venue_name: matchedAmenity?.name || charger.AddressInfo?.Title || 'Optimal Charger',
            charger: charger,
            amenity: matchedAmenity,
            distance_from_target_km: RouteCorridorService.haversineDistance(targetPoint[0], targetPoint[1], charger.AddressInfo.Latitude, charger.AddressInfo.Longitude)
          });
        } else {
          // Keep the charger as an option even if the desired amenity isn't a perfect match, 
          // so the UI can show the yellow fallback warning for it.
          candidates.push({
            venue_name: charger.AddressInfo?.Title || 'Optimal Charger (No Exact Match)',
            charger: charger,
            amenity: null,
            distance_from_target_km: RouteCorridorService.haversineDistance(targetPoint[0], targetPoint[1], charger.AddressInfo.Latitude, charger.AddressInfo.Longitude)
          });
        }
      }

      candidates.sort((a, b) => a.distance_from_target_km - b.distance_from_target_km);
      
      let finalCandidates = candidates;
      
      if (finalCandidates.length === 0 && allChargers.length > 0) {
        // Fallback: If no chargers had the exact amenity, return the chargers anyway
        // The UI can display them as chargers without the specific amenity.
        finalCandidates = allChargers.map(charger => ({
           venue_name: charger.AddressInfo?.Title || 'Charger (No Amenity Found)',
           charger: charger,
           amenity: null,
           distance_from_target_km: RouteCorridorService.haversineDistance(targetPoint[0], targetPoint[1], charger.AddressInfo?.Latitude || charger.latitude, charger.AddressInfo?.Longitude || charger.longitude)
        })).sort((a, b) => a.distance_from_target_km - b.distance_from_target_km);
      }

      if (finalCandidates.length === 0) {
        finalCandidates.push({
           venue_name: 'Highway Fast Charging Hub',
           charger: {
              AddressInfo: {
                 Title: 'Highway Fast Charging Hub',
                 Latitude: targetPoint[0],
                 Longitude: targetPoint[1]
              },
              max_power_kw: 60,
              status: 'Operational'
           },
           amenity: {
              name: 'Highway Rest & Food Court',
              type: stop_type === 'HOTEL' ? 'HOTEL' : 'RESTAURANT',
              rating: 4.5
           },
           distance_from_target_km: 0
        });
      }

      return successResponse(res, {
         venues: finalCandidates.slice(0, 5),
         target_location: { lat: targetPoint[0], lng: targetPoint[1] },
         target_distance_km: targetDistanceKm
      }, 200);
    } catch (error) {
      next(error);
    }
  },

  replanTrip: async (req, res, next) => {
    try {
      const { id } = req.params;
      const { current_location, current_soc, destination } = req.body;
      
      const newPlan = await ReplanningOrchestrator.recalculateRoute(id, current_location, current_soc, destination);
      return successResponse(res, newPlan, 200);
    } catch (error) {
      next(error);
    }
  },

  getTripDetails: async (req, res, next) => {
    try {
      // Normally fetches from MongoDB via Trip model (or an orchestrator)
      return successResponse(res, { trip_id: req.params.id, status: 'fetched' }, 200);
    } catch (error) {
      next(error);
    }
  },

  getSavedTrips: async (req, res, next) => {
    try {
      const trips = await Trip.find({ user_id: req.user.id, is_saved: true }).sort({ createdAt: -1 });
      return successResponse(res, trips, 200);
    } catch (error) {
      next(error);
    }
  },

  getRecentTrips: async (req, res, next) => {
    try {
      const trips = await Trip.find({ user_id: req.user.id })
        .sort({ createdAt: -1 })
        .limit(10);
      return successResponse(res, trips, 200);
    } catch (error) {
      next(error);
    }
  },

  getFrequentTrips: async (req, res, next) => {
    try {
      const mongoose = require('mongoose');
      const frequentTrips = await Trip.aggregate([
        { $match: { user_id: new mongoose.Types.ObjectId(req.user.id) } },
        {
          $group: {
            _id: {
              origin: {
                $cond: [
                  { $eq: [{ $type: "$origin" }, "string"] },
                  "$origin",
                  { $ifNull: ["$origin.displayName", { $ifNull: ["$origin.name", "$origin.address"] }] }
                ]
              },
              destination: {
                $cond: [
                  { $eq: [{ $type: "$destination" }, "string"] },
                  "$destination",
                  { $ifNull: ["$destination.displayName", { $ifNull: ["$destination.name", "$destination.address"] }] }
                ]
              }
            },
            count: { $sum: 1 },
            trip: { $first: "$$ROOT" }
          }
        },
        { $sort: { count: -1 } },
        { $limit: 3 }
      ]);
      
      const trips = frequentTrips.map(ft => ft.trip);
      return successResponse(res, trips, 200);
    } catch (error) {
      next(error);
    }
  },

  toggleSaveTrip: async (req, res, next) => {
    try {
      const { id } = req.params;
      const { is_saved, saved_name } = req.body;
      
      const trip = await Trip.findOneAndUpdate(
        { _id: id, user_id: req.user.id },
        { is_saved, saved_name },
        { new: true }
      );
      
      if (!trip) {
        // Fallback for custom error response
        const err = new Error('Trip not found');
        err.statusCode = 404;
        throw err;
      }
      
      return successResponse(res, trip, 200);
    } catch (error) {
      next(error);
    }
  },

  getAnalytics: async (req, res, next) => {
    try {
      const trips = await Trip.find({ user_id: req.user.id });
      let totalDistance = 0;
      let totalChargingCost = 0;
      
      trips.forEach(trip => {
        totalDistance += (trip.total_distance_km || 0);
        totalChargingCost += (trip.charging_cost_inr || 0);
      });
      
      // Assume gas car costs ~8 INR per km
      const estimatedGasCost = totalDistance * 8;
      const costSaved = Math.max(0, estimatedGasCost - totalChargingCost);
      
      return successResponse(res, {
        total_distance_km: Math.round(totalDistance),
        cost_saved_inr: Math.round(costSaved)
      }, 200);
    } catch (error) {
      next(error);
    }
  }
};

module.exports = TripController;
