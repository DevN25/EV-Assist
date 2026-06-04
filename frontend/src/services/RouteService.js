export const RouteService = {
  /**
   * Stub for fetching an optimized route between origin and destination
   * (Will integrate with OSRM, Mapbox, or Google Maps in the future)
   */
  async getRoute(originCoords, destCoords) {
    // For now, this is a placeholder. 
    // It returns straight line distance routing metrics as a foundation.
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));

    // Fallback: calculate straight-line distance if we don't have a routing API yet
    const R = 6371; // km
    const dLat = (destCoords.lat - originCoords.lat) * Math.PI / 180;
    const dLon = (destCoords.lon - originCoords.lon) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(originCoords.lat * Math.PI / 180) * Math.cos(destCoords.lat * Math.PI / 180) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    const distanceKm = R * c;

    // Apply a standard routing detour factor (1.3x straight line)
    const estimatedRouteDistance = distanceKm * 1.3;
    
    // Assume average speed of 60 km/h
    const estimatedDurationHrs = estimatedRouteDistance / 60;

    return {
      distance_km: estimatedRouteDistance,
      duration_hrs: estimatedDurationHrs,
      geometry: null // to be populated by real routing engine
    };
  }
};
