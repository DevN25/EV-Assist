import { create } from 'zustand';
import { vehicleService } from '../services/vehicleService';

export const useVehicleStore = create((set) => ({
  vehicles: [],
  activeVehicleId: null,
  isLoading: false,
  error: null,

  // Fetch logic omitted here as backend route currently targets single vehicles, 
  // but a list endpoint would populate `vehicles`.
  
  setActiveVehicle: (vehicleId) => set({ activeVehicleId: vehicleId }),
  
  addVehicle: async (vehicleData) => {
    try {
      set({ isLoading: true, error: null });
      const response = await vehicleService.addVehicle(vehicleData);
      set((state) => ({
        vehicles: [...state.vehicles, response.data.vehicle],
        isLoading: false
      }));
    } catch (error) {
      set({ error, isLoading: false });
      throw error;
    }
  }
}));
