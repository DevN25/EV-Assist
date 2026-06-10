import apiClient from './apiClient';

export const tripService = {
  planTrip: async (tripPayload) => {
    return await apiClient.post('/trips/plan', tripPayload);
  },
  suggestVenues: async (payload) => {
    return await apiClient.post('/trips/suggest-venues', payload);
  },
  simulateStep: async (payload) => {
    return await apiClient.post('/trips/simulate-step', payload);
  },
  getEvaluatedOptions: async (payload) => {
    return await apiClient.post('/trips/evaluated-options', payload);
  },
  replanTrip: async (tripId, telemetryData) => {
    return await apiClient.put(`/trips/${tripId}/replan`, telemetryData);
  },
  getTripDetails: async (tripId) => {
    return await apiClient.get(`/trips/${tripId}`);
  },
  getAnalytics: async () => {
    return await apiClient.get('/trips/analytics');
  },
  getSavedTrips: async () => {
    return await apiClient.get('/trips/saved');
  },
  getRecentTrips: async () => {
    return await apiClient.get('/trips/recent');
  },
  getFrequentTrips: async () => {
    return await apiClient.get('/trips/frequent');
  },
  toggleSaveTrip: async (tripId, data) => {
    return await apiClient.put(`/trips/${tripId}/save`, data);
  }
};
