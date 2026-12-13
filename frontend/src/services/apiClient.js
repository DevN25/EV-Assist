import axios from 'axios';

// Create a centralized Axios instance pointing to our backend API
const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1',
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request Interceptor: Inject JWT token if it exists in local storage
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('ev_assist_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response Interceptor: Global Error Normalization & 401 Logout
apiClient.interceptors.response.use(
  (response) => {
    // Normalizing the response to just return the data payload
    return response.data;
  },
  (error) => {
    // Handle 401 Unauthorized globally
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('ev_assist_token');
      // In a real app, this would trigger a Zustand store reset or window.location.href = '/login'
    }
    
    // Normalize errors so services don't have to parse Axios error objects deeply
    let message = error.response?.data?.message || error.message || 'An unexpected error occurred';
    if (error.response?.data?.errors && Array.isArray(error.response.data.errors) && error.response.data.errors.length > 0) {
      message = error.response.data.errors.map(e => e.message).join(', ');
    }
    const normalizedError = {
      ...(error.response?.data || {}),
      message
    };
    return Promise.reject(normalizedError);
  }
);

export default apiClient;
