import GooglePlacesProvider from './providers/GooglePlacesProvider';
import NominatimProvider from './providers/NominatimProvider';

/**
 * Core Location Service
 * Acts as the single point of entry for the React layer to interact with Location providers.
 * Changing the underlying provider requires zero changes to the UI components.
 */
class LocationService {
  constructor() {
    this.primaryProvider = new GooglePlacesProvider();
    this.fallbackProvider = new NominatimProvider();
  }

  /**
   * Search for a location with automatic fallback
   * @param {string} query 
   */
  async search(query) {
    if (!query || query.length < 3) return [];
    
    try {
      const results = await this.primaryProvider.search(query);
      if (results && results.length > 0) {
        return results;
      }
    } catch (error) {
      console.warn('Primary location provider failed, triggering fallback.', error);
    }

    // Fallback if primary returned empty or failed
    try {
      console.log('Using NominatimProvider fallback for:', query);
      const fallbackResults = await this.fallbackProvider.search(query);
      return fallbackResults || [];
    } catch (fallbackError) {
      console.error('Fallback location provider also failed.', fallbackError);
      return [];
    }
  }
}

export default new LocationService();
