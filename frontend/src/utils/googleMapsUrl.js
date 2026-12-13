/**
 * Utility to generate a universal Google Maps Directions URL with origin, 
 * destination, and all intermediate charging/amenity stops predefined.
 */

const getCoordinateOrQuery = (point, fallbackName = '') => {
  if (!point) return fallbackName ? encodeURIComponent(fallbackName) : '';

  // Direct lat/lng properties
  const lat = point.latitude ?? point.lat ?? point.AddressInfo?.Latitude;
  const lng = point.longitude ?? point.lng ?? point.AddressInfo?.Longitude;

  if (typeof lat === 'number' && typeof lng === 'number' && !isNaN(lat) && !isNaN(lng)) {
    return `${lat},${lng}`;
  }

  // String value
  if (typeof point === 'string' && point.trim()) {
    return encodeURIComponent(point.trim());
  }

  // Name / address string on point object
  const name = point.displayName || point.name || point.address || point.title || point.AddressInfo?.Title || fallbackName;
  if (name && typeof name === 'string' && name.trim()) {
    return encodeURIComponent(name.trim());
  }

  return '';
};

export const generateGoogleMapsUrl = (trip) => {
  if (!trip) return '#';

  // 1. Resolve Origin
  let originStr = getCoordinateOrQuery(trip.origin);
  if (!originStr && trip.route?.legs?.[0]?.start_location) {
    const loc = trip.route.legs[0].start_location;
    originStr = `${loc.lat},${loc.lng}`;
  }

  // 2. Resolve Destination
  let destStr = getCoordinateOrQuery(trip.destination);
  if (!destStr && trip.route?.legs?.[0]?.end_location) {
    const loc = trip.route.legs[0].end_location;
    destStr = `${loc.lat},${loc.lng}`;
  }

  // 3. Resolve Intermediate Stops (Charging + Custom POIs / Amenities)
  const waypointList = [];

  if (Array.isArray(trip.journey_plan)) {
    for (const stop of trip.journey_plan) {
      // Exclude START, DESTINATION, and continuous DRIVE segments
      if (stop.stop_type === 'START' || stop.stop_type === 'DESTINATION' || stop.stop_type === 'DRIVE') {
        continue;
      }

      // Check charger object
      if (stop.charger) {
        const chargerCoord = getCoordinateOrQuery(stop.charger);
        if (chargerCoord) {
          waypointList.push(chargerCoord);
          continue;
        }
      }

      // Check location object
      if (stop.location) {
        const locCoord = getCoordinateOrQuery(stop.location);
        if (locCoord) {
          waypointList.push(locCoord);
          continue;
        }
      }

      // Check direct stop coordinates or name
      const directCoord = getCoordinateOrQuery(stop, stop.reason || stop.name);
      if (directCoord) {
        waypointList.push(directCoord);
      }
    }
  }

  // Build the Universal Google Maps Directions URL
  let url = 'https://www.google.com/maps/dir/?api=1&travelmode=driving';

  if (originStr) {
    url += `&origin=${originStr}`;
  }
  if (destStr) {
    url += `&destination=${destStr}`;
  }
  if (waypointList.length > 0) {
    url += `&waypoints=${waypointList.join('%7C')}`;
  }

  return url;
};

export const openInGoogleMaps = (trip) => {
  const url = generateGoogleMapsUrl(trip);
  if (url && url !== '#') {
    window.open(url, '_blank', 'noopener,noreferrer');
  }
};
