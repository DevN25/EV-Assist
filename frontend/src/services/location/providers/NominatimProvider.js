import LocationProvider from './LocationProvider';

/**
 * OpenStreetMap Nominatim API Adapter
 */
class NominatimProvider extends LocationProvider {
  async search(query) {
    if (!query || query.length < 3) return [];
    
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&countrycodes=in&limit=5`,
        {
          headers: { 'Accept-Language': 'en-IN,en;q=0.9' }
        }
      );
      
      if (!response.ok) throw new Error('Failed to fetch location data');
      
      const data = await response.json();
      return data.map(item => ({
        displayName: item.display_name.split(',')[0], // rough extraction of name
        latitude: parseFloat(item.lat),
        longitude: parseFloat(item.lon),
        placeId: item.place_id.toString(),
        address: item.display_name,
        source: 'nominatim'
      }));
    } catch (error) {
      console.error('NominatimProvider Search Error:', error);
      return [];
    }
  }
}

export default NominatimProvider;
