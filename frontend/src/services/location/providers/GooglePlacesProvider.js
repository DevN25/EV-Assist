import LocationProvider from './LocationProvider';
import apiClient from '../../apiClient';

/**
 * Google Places API Adapter
 * Routes through the EV-Assist backend to securely utilize the GOOGLE_MAPS_API_KEY
 */
class GooglePlacesProvider extends LocationProvider {
  async search(query) {
    if (!query) return [];
    try {
      const response = await apiClient.get(`/locations/search?q=${encodeURIComponent(query)}`);
      if (response && response.success) {
        return response.data;
      }
      return [];
    } catch (error) {
      console.error('GooglePlacesProvider Error:', error);
      return [];
    }
  }
}

export default GooglePlacesProvider;
