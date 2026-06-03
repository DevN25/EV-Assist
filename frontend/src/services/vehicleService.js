import apiClient from './apiClient';

export const vehicleService = {
  addVehicle: async (vehicleData) => {
    return await apiClient.post('/vehicles', vehicleData);
  },
  updateVehicle: async (vehicleId, vehicleData) => {
    return await apiClient.put(`/vehicles/${vehicleId}`, vehicleData);
  },
  getVehicle: async (vehicleId) => {
    return await apiClient.get(`/vehicles/${vehicleId}`);
  }
};
