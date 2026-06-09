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
  }
};
