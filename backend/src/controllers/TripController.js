const TripOrchestrator = require('../orchestrators/TripOrchestrator');
const ReplanningOrchestrator = require('../orchestrators/ReplanningOrchestrator');
const { successResponse } = require('../utils/response');

const TripController = {
  createTripPlan: async (req, res, next) => {
    try {
      // req.body is completely sanitized by tripPlanningValidation Zod schema
      const tripPlan = await TripOrchestrator.generateTripPlan(req.body);
      
      // Format success JSON payload
      return successResponse(res, tripPlan, 201);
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
