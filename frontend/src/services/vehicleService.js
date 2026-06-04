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
  },
  getVehicles: async () => {
    return await apiClient.get('/vehicles');
  },
  getMetadata: async () => {
    return await apiClient.get('/vehicles/metadata');
  },
  deleteVehicle: async (vehicleId) => {
    return await apiClient.delete(`/vehicles/${vehicleId}`);
  },
  setDefaultVehicle: async (vehicleId) => {
    return await apiClient.put(`/vehicles/${vehicleId}/default`);
  }
};
