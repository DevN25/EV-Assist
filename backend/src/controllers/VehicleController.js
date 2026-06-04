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
  },

  getAllVehicles: async (req, res, next) => {
    try {
      const vehicles = await VehicleOrchestrator.getAllVehicles(req.user.id);
      return successResponse(res, { vehicles }, 200);
    } catch (error) {
      next(error);
    }
  },

  deleteVehicle: async (req, res, next) => {
    try {
      await VehicleOrchestrator.deleteVehicle(req.user.id, req.params.id);
      return successResponse(res, { message: 'Vehicle deleted successfully' }, 200);
    } catch (error) {
      next(error);
    }
  },

  setDefaultVehicle: async (req, res, next) => {
    try {
      const vehicle = await VehicleOrchestrator.setDefaultVehicle(req.user.id, req.params.id);
      return successResponse(res, { message: 'Default vehicle updated', vehicle }, 200);
    } catch (error) {
      next(error);
    }
  },

  getMetadata: async (req, res, next) => {
    try {
      const dataset = await VehicleOrchestrator.getMetadataDataset();
      return successResponse(res, { dataset }, 200);
    } catch (error) {
      next(error);
    }
  }
};

module.exports = VehicleController;
