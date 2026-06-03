import { create } from 'zustand';
import { analyticsService } from '../services/analyticsService';

export const useAnalyticsStore = create((set) => ({
  dashboardMetrics: null,
  isLoading: false,
  error: null,

  fetchDashboard: async (timeframe = '30d') => {
    try {
      set({ isLoading: true, error: null });
      const response = await analyticsService.getDashboard(timeframe);
      set({ dashboardMetrics: response.data, isLoading: false });
    } catch (error) {
      set({ error, isLoading: false });
    }
  }
}));
