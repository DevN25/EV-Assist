import { create } from 'zustand';
import { vehicleService } from '../services/vehicleService';

export const useVehicleStore = create((set) => ({
  vehicles: [],
  metadata: null,
  activeVehicleId: null,
  isLoading: false,
  error: null,

  loadMetadata: async () => {
    try {
      const response = await vehicleService.getMetadata();
      set({ metadata: response.data.dataset });
    } catch (error) {
      console.error('Failed to load vehicle metadata', error);
    }
  },

  loadVehicles: async () => {
    try {
      set({ isLoading: true, error: null });
      const response = await vehicleService.getVehicles();
      const vehicles = response.data.vehicles || [];
      const defaultVehicle = vehicles.find(v => v.is_default);
      set({ vehicles, activeVehicleId: defaultVehicle ? defaultVehicle._id : (vehicles[0]?._id || null), isLoading: false });
    } catch (error) {
      set({ error, isLoading: false });
    }
  },
  
  setActiveVehicle: (vehicleId) => set({ activeVehicleId: vehicleId }),
  
  addVehicle: async (vehicleData) => {
    try {
      set({ isLoading: true, error: null });
      const response = await vehicleService.addVehicle(vehicleData);
      set((state) => {
        const newVehicles = [...state.vehicles, response.data.vehicle];
        return {
          vehicles: newVehicles,
          activeVehicleId: state.activeVehicleId || response.data.vehicle._id,
          isLoading: false
        };
      });
    } catch (error) {
      set({ error, isLoading: false });
      throw error;
    }
  },

  updateVehicle: async (vehicleId, vehicleData) => {
    try {
      set({ isLoading: true, error: null });
      const response = await vehicleService.updateVehicle(vehicleId, vehicleData);
      set((state) => ({
        vehicles: state.vehicles.map(v => v._id === vehicleId ? response.data.vehicle : v),
        isLoading: false
      }));
    } catch (error) {
      set({ error, isLoading: false });
      throw error;
    }
  },

  deleteVehicle: async (vehicleId) => {
    try {
      set({ isLoading: true, error: null });
      await vehicleService.deleteVehicle(vehicleId);
      set((state) => {
        const remaining = state.vehicles.filter(v => v._id !== vehicleId);
        return {
          vehicles: remaining,
          activeVehicleId: state.activeVehicleId === vehicleId ? (remaining[0]?._id || null) : state.activeVehicleId,
          isLoading: false
        };
      });
    } catch (error) {
      set({ error, isLoading: false });
      throw error;
    }
  },

  setDefaultVehicle: async (vehicleId) => {
    try {
      set({ isLoading: true, error: null });
      const response = await vehicleService.setDefaultVehicle(vehicleId);
      set((state) => ({
        vehicles: state.vehicles.map(v => ({ ...v, is_default: v._id === vehicleId })),
        activeVehicleId: vehicleId,
        isLoading: false
      }));
    } catch (error) {
      set({ error, isLoading: false });
      throw error;
    }
  }
}));
