const Vehicle = require('../models/Vehicle');
const { logInfo, logError } = require('../utils/logging');
const { AppError } = require('../utils/errors');

const VehicleOrchestrator = {
  addVehicle: async (userId, vehicleData) => {
    try {
      logInfo('VehicleOrchestrator', `Adding vehicle for user ${userId}`);
      const vehicle = await Vehicle.create({
        user_id: userId,
        ...vehicleData
      });
      return vehicle;
    } catch (error) {
      logError('VehicleOrchestrator', 'Failed to add vehicle', error);
      throw new AppError('Vehicle creation failed', 500, 'VEHICLE_ERROR');
    }
  },

  updateVehicle: async (userId, vehicleId, updateData) => {
    try {
      logInfo('VehicleOrchestrator', `Updating vehicle ${vehicleId}`);
      const vehicle = await Vehicle.findOneAndUpdate(
        { _id: vehicleId, user_id: userId },
        updateData,
        { new: true, runValidators: true }
      );
      if (!vehicle) throw new AppError('Vehicle not found or unauthorized', 404, 'NOT_FOUND');
      return vehicle;
    } catch (error) {
      logError('VehicleOrchestrator', 'Failed to update vehicle', error);
      if (error instanceof AppError) throw error;
      throw new AppError('Vehicle update failed', 500, 'VEHICLE_ERROR');
    }
  },

  getVehicle: async (userId, vehicleId) => {
    try {
      const vehicle = await Vehicle.findOne({ _id: vehicleId, user_id: userId });
      if (!vehicle) throw new AppError('Vehicle not found', 404, 'NOT_FOUND');
      return vehicle;
    } catch (error) {
      logError('VehicleOrchestrator', 'Failed to fetch vehicle', error);
      if (error instanceof AppError) throw error;
      throw new AppError('Vehicle fetch failed', 500, 'VEHICLE_ERROR');
    }
  }
};

module.exports = VehicleOrchestrator;
