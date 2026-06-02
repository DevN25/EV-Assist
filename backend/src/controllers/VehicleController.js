const { successResponse } = require('../utils/response');
const VehicleOrchestrator = require('../orchestrators/VehicleOrchestrator');

const VehicleController = {
  addVehicle: async (req, res, next) => {
    try {
      const vehicle = await VehicleOrchestrator.addVehicle(req.user.id, req.body);
      return successResponse(res, { message: 'Vehicle added successfully', vehicle }, 201);
    } catch (error) {
      next(error);
    }
  },

  updateVehicle: async (req, res, next) => {
    try {
      const vehicle = await VehicleOrchestrator.updateVehicle(req.user.id, req.params.id, req.body);
      return successResponse(res, { message: 'Vehicle updated', vehicle }, 200);
    } catch (error) {
      next(error);
    }
  },

  getVehicle: async (req, res, next) => {
    try {
      const vehicle = await VehicleOrchestrator.getVehicle(req.user.id, req.params.id);
      return successResponse(res, { vehicle }, 200);
    } catch (error) {
      next(error);
    }
  }
};

module.exports = VehicleController;
