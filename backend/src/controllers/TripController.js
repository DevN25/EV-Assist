const TripOrchestrator = require('../orchestrators/TripOrchestrator');
const ReplanningOrchestrator = require('../orchestrators/ReplanningOrchestrator');
const { successResponse } = require('../utils/response');
const Trip = require('../models/Trip');

const TripController = {
  createTripPlan: async (req, res, next) => {
    try {
      const tripPlan = await TripOrchestrator.generateTripPlan(req.user.id, req.body);
      
      const mappedOrigin = typeof req.body.origin === 'object' ? req.body.origin.displayName || req.body.origin.address : req.body.origin;
      const mappedDestination = typeof req.body.destination === 'object' ? req.body.destination.displayName || req.body.destination.address : req.body.destination;
      const tripDistanceKm = (tripPlan.route?.legs?.[0]?.distance?.value || 0) / 1000;
      
      const chargersArray = Array.isArray(tripPlan.recommended_chargers) 
        ? tripPlan.recommended_chargers 
        : (tripPlan.recommended_chargers?.chargers || []);

      const tripDoc = await Trip.create({
        user_id: req.user.id,
        vehicle_id: req.body.vehicle_id,
        origin: mappedOrigin,
        destination: mappedDestination,
        route_polyline: tripPlan.route?.overview_polyline?.points || '',
        total_distance_km: tripDistanceKm,
        rrs_score: tripPlan.rrs_score,
        current_rai_score: tripPlan.rai_score,
        energy_required_kwh: tripPlan.energy_required_kwh,
        available_energy_kwh: tripPlan.available_energy_kwh,
        arrival_energy_kwh: tripPlan.arrival_energy_kwh,
        predicted_arrival_soc: tripPlan.predicted_arrival_soc,
        charging_required: tripPlan.charging_required,
        minimum_safe_soc: tripPlan.minimum_safe_soc,
        risk_level: tripPlan.risk_level,
        recommendation_reason: tripPlan.recommendation_reason,
        recommended_charger: tripPlan.recommended_charger,
        ranked_chargers: tripPlan.ranked_chargers,
        recommended_journey_stop: tripPlan.recommended_journey_stop,
        ranked_journey_stops: tripPlan.ranked_journey_stops,
        topsis_score: tripPlan.topsis_score,
        target_soc: tripPlan.target_soc,
        energy_needed_kwh: tripPlan.energy_needed_kwh,
        charging_duration_hours: tripPlan.charging_duration_hours,
        charging_duration_minutes: tripPlan.charging_duration_minutes,
        charging_cost_inr: tripPlan.charging_cost_inr,
        recommendation_score: tripPlan.recommendation_score,
        route_rank: tripPlan.route_rank,
        route_summary: tripPlan.route_summary,
        ranked_routes: tripPlan.ranked_routes,
        journey_plan: tripPlan.journey_plan,
        is_multi_day: tripPlan.is_multi_day,
        multi_day_plan: tripPlan.multi_day_plan,
        trip_mode: req.body.trip_mode,
        charging_stops: [] // Forcing empty for now to avoid ObjectId validation errors on external APIs
      });

      const responsePayload = {
        ...tripDoc.toObject(),
        route: tripPlan.route,
        alternative_routes: tripPlan.alternative_routes,
        charging_stops: chargersArray,
        tourism_stops: tripPlan.tourism_recommendations || [],
        estimated_cost: tripPlan.estimated_cost,
        weather_conditions: tripPlan.weather_conditions
      };
      
      return successResponse(res, responsePayload, 201);
    } catch (error) {
      // Handled cleanly by global error middleware (captures AppError thrown by Orchestrator)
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
  }
};

module.exports = TripController;
