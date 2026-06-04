import { create } from 'zustand';
import { tripService } from '../services/tripService';

export const useTripStore = create((set) => ({
  currentTripPayload: {
    origin: null,
    destination: null,
    vehicle_id: null,
    current_soc: null,
    trip_mode: 'BALANCED',
    estimated_distance_km: null,
    estimated_duration_hrs: null,
    estimated_energy_kwh: null
  },
  routeResults: null,
  isPlanning: false,
  error: null,

  setTripPayload: (payloadUpdates) => set((state) => ({
    currentTripPayload: { ...state.currentTripPayload, ...payloadUpdates }
  })),

  planTrip: async () => {
    try {
      set({ isPlanning: true, error: null, routeResults: null });
      const { currentTripPayload } = useTripStore.getState();
      const response = await tripService.planTrip(currentTripPayload);
      set({ routeResults: response.data, isPlanning: false });
    } catch (error) {
      set({ error, isPlanning: false });
      throw error;
    }
  },

  clearTrip: () => set({ routeResults: null, error: null })
}));
