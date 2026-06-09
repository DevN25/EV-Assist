const Vehicle = require('../models/Vehicle');
const EVMetadata = require('../models/EVMetadata');
const { logInfo, logError } = require('../utils/logging');
const { AppError } = require('../utils/errors');
const VehicleIntelligence = require('../algorithms/VehicleIntelligence');

const VehicleOrchestrator = {
  addVehicle: async (userId, vehicleData) => {
    try {
      logInfo('VehicleOrchestrator', `Adding vehicle for user ${userId}`);

      let baseSpec;
      if (vehicleData.is_custom) {
        baseSpec = {
          battery_capacity_kwh: vehicleData.battery_capacity_kwh,
          rated_range_km: vehicleData.rated_range_km,
          max_ac_charge_kw: vehicleData.max_ac_charge_kw,
          max_dc_charge_kw: vehicleData.max_dc_charge_kw,
          efficiency_kwh_per_100km: (vehicleData.battery_capacity_kwh * 100) / vehicleData.rated_range_km,
          vehicle_segment: 'Custom',
          connector_types: ['Custom']
        };
      } else {
        baseSpec = await EVMetadata.findOne({
          make: vehicleData.make,
          model: vehicleData.model,
          variant: vehicleData.variant
        }).lean();
        if (!baseSpec) throw new AppError('Vehicle specification not found in database', 400);
      }

      if (baseSpec && baseSpec._id) {
        delete baseSpec._id;
      }

      const calculated = VehicleIntelligence.estimateDegradation(
        baseSpec,
        vehicleData.year,
        vehicleData.odometer_km
      );

      const vehicle = await Vehicle.create({
        user_id: userId,
        make: vehicleData.make,
        model: vehicleData.model,
        variant: vehicleData.variant || 'Custom',
        year: vehicleData.year,
        odometer_km: vehicleData.odometer_km,
        is_default: vehicleData.is_default || false,
        is_custom: vehicleData.is_custom || false,
        ...baseSpec,
        ...calculated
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

      const vehicleToUpdate = await Vehicle.findOne({ _id: vehicleId, user_id: userId });
      if (!vehicleToUpdate) throw new AppError('Vehicle not found or unauthorized', 404, 'NOT_FOUND');

      const make = updateData.make || vehicleToUpdate.make;
      const model = updateData.model || vehicleToUpdate.model;
      const variant = updateData.variant || vehicleToUpdate.variant;
      const year = updateData.year || vehicleToUpdate.year;
      const odometer_km = updateData.odometer_km !== undefined ? updateData.odometer_km : vehicleToUpdate.odometer_km;

      let baseSpec;
      if (vehicleToUpdate.is_custom || updateData.is_custom) {
        baseSpec = {
          battery_capacity_kwh: updateData.battery_capacity_kwh !== undefined ? updateData.battery_capacity_kwh : vehicleToUpdate.battery_capacity_kwh,
          rated_range_km: updateData.rated_range_km !== undefined ? updateData.rated_range_km : vehicleToUpdate.rated_range_km,
          max_ac_charge_kw: updateData.max_ac_charge_kw !== undefined ? updateData.max_ac_charge_kw : vehicleToUpdate.max_ac_charge_kw,
          max_dc_charge_kw: updateData.max_dc_charge_kw !== undefined ? updateData.max_dc_charge_kw : vehicleToUpdate.max_dc_charge_kw,
          vehicle_segment: vehicleToUpdate.vehicle_segment,
          connector_types: vehicleToUpdate.connector_types
        };
        baseSpec.efficiency_kwh_per_100km = (baseSpec.battery_capacity_kwh * 100) / baseSpec.rated_range_km;
      } else {
        baseSpec = await EVMetadata.findOne({
          make: make,
          model: model,
          variant: variant
        }).lean();
        if (!baseSpec) throw new AppError('Vehicle specification not found in database', 400);
      }

      if (baseSpec && baseSpec._id) {
        delete baseSpec._id;
      }

      const calculated = VehicleIntelligence.estimateDegradation(
        baseSpec,
        year,
        odometer_km
      );

      const completeUpdateData = {
        ...updateData,
        ...baseSpec,
        ...calculated
      };

      const vehicle = await Vehicle.findOneAndUpdate(
        { _id: vehicleId, user_id: userId },
        completeUpdateData,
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
  },

  getAllVehicles: async (userId) => {
    try {
      return await Vehicle.find({ user_id: userId }).sort({ createdAt: -1 });
    } catch (error) {
      logError('VehicleOrchestrator', 'Failed to list vehicles', error);
      throw new AppError('Vehicle list failed', 500, 'VEHICLE_ERROR');
    }
  },

  deleteVehicle: async (userId, vehicleId) => {
    try {
      logInfo('VehicleOrchestrator', `Deleting vehicle ${vehicleId}`);
      const vehicle = await Vehicle.findOneAndDelete({ _id: vehicleId, user_id: userId });
      if (!vehicle) throw new AppError('Vehicle not found or unauthorized', 404, 'NOT_FOUND');
      return { success: true };
    } catch (error) {
      logError('VehicleOrchestrator', 'Failed to delete vehicle', error);
      if (error instanceof AppError) throw error;
      throw new AppError('Vehicle delete failed', 500, 'VEHICLE_ERROR');
    }
  },

  setDefaultVehicle: async (userId, vehicleId) => {
    try {
      logInfo('VehicleOrchestrator', `Setting default vehicle to ${vehicleId}`);
      // 1. Unset all current defaults
      await Vehicle.updateMany({ user_id: userId }, { is_default: false });
      
      // 2. Set the requested vehicle as default
      const vehicle = await Vehicle.findOneAndUpdate(
        { _id: vehicleId, user_id: userId },
        { is_default: true },
        { new: true }
      );
      if (!vehicle) throw new AppError('Vehicle not found or unauthorized', 404, 'NOT_FOUND');
      return vehicle;
    } catch (error) {
      logError('VehicleOrchestrator', 'Failed to set default vehicle', error);
      if (error instanceof AppError) throw error;
      throw new AppError('Set default vehicle failed', 500, 'VEHICLE_ERROR');
    }
  },

  getMetadataDataset: async () => {
    try {
      const records = await EVMetadata.find({}).lean();
      const dataset = {};
      
      records.forEach(record => {
        if (!dataset[record.make]) dataset[record.make] = {};
        if (!dataset[record.make][record.model]) dataset[record.make][record.model] = {};
        
        const { make, model, variant, _id, createdAt, updatedAt, __v, ...specs } = record;
        dataset[record.make][record.model][record.variant] = specs;
      });
      
      return dataset;
    } catch (error) {
      logError('VehicleOrchestrator', 'Failed to construct metadata dataset', error);
      throw new AppError('Metadata construction failed', 500, 'VEHICLE_ERROR');
    }
  }
};

module.exports = VehicleOrchestrator;
