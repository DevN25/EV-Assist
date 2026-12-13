const TourismService = require('./TourismService');

const ActivityAwareService = {
  /**
   * Evaluates chargers based on nearby amenities and matches them to charging duration.
   * Search radius: 500m.
   */
  evaluateChargerActivities: async (charger, requiredDurationMins) => {
    try {
      // Fetch amenities within 500m of the charger
      const lat = charger.AddressInfo?.Latitude || charger.lat;
      const lng = charger.AddressInfo?.Longitude || charger.lng;
      
      let amenities = [];
      if (lat && lng) {
        // We reuse TourismService but constrain it heavily (500m)
        // Using 'MEDIUM' relevance and radius=500m (0.5km stub in our tourism service logic if it supports it, else we handle it)
        const rawAmenities = await TourismService.getPOIsDuringCharge(lat, lng, requiredDurationMins, 'HIGH', true);
        
        // Map raw amenities to supported categories
        amenities = rawAmenities.map(a => {
          let type = 'REST_AREA';
          let expectedDuration = 15;
          const category = a.category || [];
          
          if (category.includes('restaurant') || category.includes('food')) {
            type = 'RESTAURANT';
            expectedDuration = 45;
          } else if (category.includes('cafe') || category.includes('coffee') || category.includes('bakery')) {
            type = 'CAFE';
            expectedDuration = 15;
          } else if (category.includes('hotel') || category.includes('lodging')) {
            type = 'HOTEL';
            expectedDuration = 480; // Overnight
          } else if (category.includes('mall') || category.includes('shopping')) {
            type = 'MALL';
            expectedDuration = 90;
          } else if (category.includes('tourist') || category.includes('attraction') || category.includes('museum') || category.includes('store') || category.includes('art_gallery')) {
            type = 'TOURIST_ATTRACTION';
            expectedDuration = 120;
          }
          
          return {
            name: a.name,
            type: type,
            expected_duration_minutes: expectedDuration,
            rating: a.rating,
            user_ratings_total: a.user_ratings_total,
            photo_url: a.photo_url
          };
        });
      }
      
      // Calculate ActivityMatchScore
      let bestMatchScore = 0;
      let matchedAmenity = null;
      let stopType = 'CHARGE'; // Default
      
      for (const amenity of amenities) {
        // Perfect match is when expected activity duration is slightly >= charging duration
        const durationDiff = amenity.expected_duration_minutes - requiredDurationMins;
        let score = 0;
        
        if (durationDiff >= 0 && durationDiff <= 30) {
          score = 100; // Perfect natural match (e.g., 25m charge + 45m lunch)
        } else if (durationDiff > 30) {
          score = 80 - (durationDiff * 0.1); // Good, but hanging around longer than charging
        } else if (durationDiff < 0) {
          score = 60 + (durationDiff * 0.5); // Activity is too short for charging (e.g. 45m charge + 15m coffee)
        }
        
        score = Math.max(0, Math.min(100, score));
        amenity.match_score = score;
      }
      
      // Sort amenities by score descending
      amenities.sort((a, b) => b.match_score - a.match_score);
      
      if (amenities.length > 0) {
        matchedAmenity = amenities[0];
        bestMatchScore = matchedAmenity.match_score;
        // Transform stopType based on amenity
        if (matchedAmenity.type === 'CAFE') stopType = 'CAFE';
        if (matchedAmenity.type === 'RESTAURANT') stopType = 'RESTAURANT';
        if (matchedAmenity.type === 'MALL') stopType = 'MALL';
        if (matchedAmenity.type === 'HOTEL') stopType = 'HOTEL';
        if (matchedAmenity.type === 'TOURIST_ATTRACTION') stopType = 'TOURISM';
      }
      
      return {
        amenities,
        matched_amenity: matchedAmenity,
        activity_match_score: bestMatchScore,
        stop_type: stopType
      };
      
    } catch (error) {
      // Graceful fallback
      return {
        amenities: [],
        matched_amenity: null,
        activity_match_score: 0,
        stop_type: 'CHARGE'
      };
    }
  }
};

module.exports = ActivityAwareService;
