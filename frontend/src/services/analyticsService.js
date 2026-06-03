import apiClient from './apiClient';

export const analyticsService = {
  getDashboard: async (timeframe) => {
    return await apiClient.get(`/analytics/dashboard?timeframe=${timeframe}`);
  }
};
