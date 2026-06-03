import apiClient from './apiClient';

export const tripService = {
  planTrip: async (tripPayload) => {
    return await apiClient.post('/trips/plan', tripPayload);
  },
  replanTrip: async (tripId, telemetryData) => {
    return await apiClient.put(`/trips/${tripId}/replan`, telemetryData);
  },
  getTripDetails: async (tripId) => {
    return await apiClient.get(`/trips/${tripId}`);
  }
};
