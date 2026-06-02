const GooglePlacesClient = require('../integrations/googlePlaces');
const TourismRecommendation = require('../models/TourismRecommendation');
const { scoreTourismPOIs } = require('../algorithms/TourismScoringAlgorithm');
const { logInfo, logError } = require('../utils/logging');

const TourismService = {
  getPOIsDuringCharge: async (lat, lng, dwellTimeMins, prefCostLevel, reqFamilyFriendly) => {
    try {
      logInfo('TourismService', 'Orchestrating POI retrieval for charging stop');

      // 1. Fetch raw POIs via Integration Client
      const rawPOIs = await GooglePlacesClient.searchNearby(lat, lng, 2000, 'restaurant');
      
      // Map API response to our expected schema shape before algorithmic processing
      const mappedPOIs = rawPOIs.results.map(place => ({
        name: place.name,
        rating: place.rating,
        estimated_duration_mins: 45, // Stub: In reality derived from place type
        cost_level: place.price_level > 2 ? 'HIGH' : 'MEDIUM',
        family_friendly: true // Stub: In reality derived from tags
      }));

      // 2. Delegate scoring and matching to Algorithm Layer
      const recommendedPOIs = scoreTourismPOIs(mappedPOIs, dwellTimeMins, prefCostLevel, reqFamilyFriendly);

      return recommendedPOIs;
    } catch (error) {
      logError('TourismService', 'Error orchestrating tourism recommendations', error);
      throw error;
    }
  }
};

module.exports = TourismService;
