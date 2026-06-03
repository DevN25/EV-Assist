import { create } from 'zustand';
import { preferenceService } from '../services/preferenceService';

export const usePreferenceStore = create((set, get) => ({
  preferences: null,
  isLoading: false,
  error: null,

  loadPreferences: async () => {
    try {
      set({ isLoading: true, error: null });
      const response = await preferenceService.getPreferences();
      set({ preferences: response.data.preferences, isLoading: false });
    } catch (error) {
      set({ error, isLoading: false });
    }
  },

  updatePreferences: async (updateData) => {
    try {
      set({ isLoading: true, error: null });
      const response = await preferenceService.updatePreferences(updateData);
      set({ preferences: response.data.preferences, isLoading: false });
    } catch (error) {
      set({ error, isLoading: false });
      throw error;
    }
  },

  addFavoriteDestination: async (destination) => {
    try {
      const response = await preferenceService.addDestination(destination);
      set((state) => ({
        preferences: {
          ...state.preferences,
          favorite_destinations: response.data.favorite_destinations
        }
      }));
    } catch (error) {
      set({ error });
      throw error;
    }
  },

  removeFavoriteDestination: async (destId) => {
    try {
      const response = await preferenceService.removeDestination(destId);
      set((state) => ({
        preferences: {
          ...state.preferences,
          favorite_destinations: response.data.favorite_destinations
        }
      }));
    } catch (error) {
      set({ error });
      throw error;
    }
  },

  resetPreferences: () => set({ preferences: null, error: null })
}));
