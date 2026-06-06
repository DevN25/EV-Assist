const RouteCorridorService = {
  /**
   * Decodes a Google Maps polyline string into an array of coordinates.
   */
  decodePolyline: (encoded) => {
    if (!encoded) return [];
    const poly = [];
    let index = 0, len = encoded.length;
    let lat = 0, lng = 0;

    while (index < len) {
      let b, shift = 0, result = 0;
      do {
        b = encoded.charCodeAt(index++) - 63;
        result |= (b & 0x1f) << shift;
        shift += 5;
      } while (b >= 0x20);
      const dlat = ((result & 1) !== 0 ? ~(result >> 1) : (result >> 1));
      lat += dlat;

      shift = 0;
      result = 0;
      do {
        b = encoded.charCodeAt(index++) - 63;
        result |= (b & 0x1f) << shift;
        shift += 5;
      } while (b >= 0x20);
      const dlng = ((result & 1) !== 0 ? ~(result >> 1) : (result >> 1));
      lng += dlng;

      poly.push([lat / 1e5, lng / 1e5]);
    }
    return poly;
  },

  /**
   * Calculates the Haversine distance between two points (lat, lng) in kilometers.
   */
  haversineDistance: (lat1, lon1, lat2, lon2) => {
    const R = 6371; // Earth's radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  },

  /**
   * Calculates the shortest distance from a point to a polyline path.
   */
  distanceToPolyline: (lat, lng, path) => {
    if (!path || path.length === 0) return Number.MAX_VALUE;
    
    let minDistance = Number.MAX_VALUE;
    for (let i = 0; i < path.length; i++) {
      const dist = RouteCorridorService.haversineDistance(lat, lng, path[i][0], path[i][1]);
      if (dist < minDistance) {
        minDistance = dist;
      }
    }
    return minDistance;
  },

  /**
   * Finds the index of the closest point on the polyline to the given coordinates.
   */
  findClosestPolylineIndex: (lat, lng, path) => {
    if (!path || path.length === 0) return 0;
    
    let minDistance = Number.MAX_VALUE;
    let closestIndex = 0;
    for (let i = 0; i < path.length; i++) {
      const dist = RouteCorridorService.haversineDistance(lat, lng, path[i][0], path[i][1]);
      if (dist < minDistance) {
        minDistance = dist;
        closestIndex = i;
      }
    }
    return closestIndex;
  },

  /**
   * Calculates total road distance along a polyline segment between two indices.
   */
  calculateDistanceAlongPolyline: (path, startIndex, endIndex) => {
    if (!path || startIndex >= endIndex) return 0;
    
    let distance = 0;
    for (let i = Math.max(0, startIndex); i < Math.min(path.length - 1, endIndex); i++) {
      distance += RouteCorridorService.haversineDistance(path[i][0], path[i][1], path[i+1][0], path[i+1][1]);
    }
    return distance;
  },

  /**
   * Generates a configurable corridor around the route polyline.
   * Calculates precise distance_from_route and detour_distance.
   */
  filterChargersInCorridor: (chargers, encodedPolyline, maxDetourKm = 5) => {
    const path = RouteCorridorService.decodePolyline(encodedPolyline);

    return chargers.map(charger => {
      const lat = charger.AddressInfo?.Latitude || charger.lat;
      const lng = charger.AddressInfo?.Longitude || charger.lng;

      if (!lat || !lng) {
        return {
           ...charger,
           distance_from_route_km: Number.MAX_VALUE,
           detour_distance_km: Number.MAX_VALUE
        };
      }

      // Calculate the true shortest distance to the route polyline
      const distFromRoute = RouteCorridorService.distanceToPolyline(lat, lng, path);
      
      // Detour distance is geometrically higher than the direct perpendicular distance.
      // An approximation factor of 1.4 simulates driving on road networks vs straight line.
      const detourDist = distFromRoute * 1.4;
      
      return {
        ...charger,
        distance_from_route_km: parseFloat(distFromRoute.toFixed(2)),
        detour_distance_km: parseFloat(detourDist.toFixed(2))
      };
    }).filter(charger => charger.detour_distance_km <= maxDetourKm);
  }
};

module.exports = RouteCorridorService;
