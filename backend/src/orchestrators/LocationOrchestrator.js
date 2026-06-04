const axios = require('axios');

class LocationOrchestrator {
  async searchLocations(query) {
    if (!query) return [];

    const apiKey = process.env.GOOGLE_MAPS_API_KEY;
    if (!apiKey) {
      console.warn('Missing GOOGLE_MAPS_API_KEY.');
      return [];
    }

    try {
      // Using Text Search for autocomplete-like results that include geometry
      const response = await axios.get('https://maps.googleapis.com/maps/api/place/textsearch/json', {
        params: {
          query: query,
          key: apiKey,
          region: 'in'
        }
      });

      if (response.data.status !== 'OK') {
        console.error('Google Places API Error:', response.data.status);
        return [];
      }

      return response.data.results.slice(0, 5).map(place => ({
        displayName: place.name,
        latitude: place.geometry.location.lat,
        longitude: place.geometry.location.lng,
        placeId: place.place_id,
        address: place.formatted_address,
        source: 'google'
      }));
    } catch (error) {
      console.error('Location Orchestrator Error:', error.message);
      return [];
    }
  }
}

module.exports = new LocationOrchestrator();
