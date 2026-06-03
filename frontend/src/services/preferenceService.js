import apiClient from './apiClient';

export const preferenceService = {
  getPreferences: async () => {
    return await apiClient.get('/preferences');
  },
  updatePreferences: async (updateData) => {
    return await apiClient.put('/preferences', updateData);
  },
  addDestination: async (destination) => {
    return await apiClient.post('/preferences/destinations', destination);
  },
  removeDestination: async (destId) => {
    return await apiClient.delete(`/preferences/destinations/${destId}`);
  }
};
