const AnalyticsOrchestrator = require('../orchestrators/AnalyticsOrchestrator');
const { successResponse } = require('../utils/response');

const AnalyticsController = {
  getTripAnalytics: async (req, res, next) => {
    try {
      // Stub for individual trip analytics retrieval
      return successResponse(res, { trip_id: req.params.id, energy_saved: '15kWh', insights: 'Efficient driving!' }, 200);
    } catch (error) {
      next(error);
    }
  },

  getDashboardSummary: async (req, res, next) => {
    try {
      // Validated by dashboardQueryValidation Zod schema
      const timeframe = req.query.timeframe || '30d';
      
      const summary = await AnalyticsOrchestrator.generateDashboardStats(timeframe);
      return successResponse(res, summary, 200);
    } catch (error) {
      next(error);
    }
  }
};

module.exports = AnalyticsController;
