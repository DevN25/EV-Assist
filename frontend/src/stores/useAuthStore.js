import { create } from 'zustand';
import { authService } from '../services/authService';

export const useAuthStore = create((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true, // Used for initial session load
  error: null,

  login: async (email, password) => {
    try {
      set({ isLoading: true, error: null });
      const response = await authService.login(email, password);
      const { token } = response.data;
      localStorage.setItem('ev_assist_token', token);
      
      // Fetch profile immediately after login
      const profileResponse = await authService.getProfile();
      set({ user: profileResponse.data.profile, isAuthenticated: true, isLoading: false });
    } catch (error) {
      set({ error, isLoading: false, isAuthenticated: false });
      throw error;
    }
  },

  register: async (userData) => {
    try {
      set({ isLoading: true, error: null });
      await authService.register(userData);
      // Auto login after register
      await useAuthStore.getState().login(userData.email, userData.password);
    } catch (error) {
      set({ error, isLoading: false });
      throw error;
    }
  },

  logout: () => {
    localStorage.removeItem('ev_assist_token');
    set({ user: null, isAuthenticated: false });
  },

  checkSession: async () => {
    const token = localStorage.getItem('ev_assist_token');
    if (!token) {
      set({ isLoading: false, isAuthenticated: false });
      return;
    }

    try {
      const response = await authService.getProfile();
      set({ user: response.data.profile, isAuthenticated: true, isLoading: false });
    } catch (error) {
      // Token is likely invalid or expired. Interceptor already removed it.
      set({ user: null, isAuthenticated: false, isLoading: false });
    }
  }
}));
