import apiClient from './apiClient';

export const authService = {
  login: async (email, password) => {
    return await apiClient.post('/auth/login', { email, password });
  },
  register: async (userData) => {
    return await apiClient.post('/auth/register', userData);
  },
  getProfile: async () => {
    return await apiClient.get('/auth/profile');
  }
};
