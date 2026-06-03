import { create } from 'zustand';

// Decoupled user store for profile-specific updates independent of raw auth state
export const useUserStore = create((set) => ({
  profile: null,
  
  setProfile: (profileData) => set({ profile: profileData }),
  
  clearProfile: () => set({ profile: null })
}));
