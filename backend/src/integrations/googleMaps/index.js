const axios = require('axios');
const axiosRetry = require('axios-retry').default;
const config = require('../../config/googleMaps');
const { ExternalAPIError } = require('../../utils/errors');
const { logInfo, logError } = require('../../utils/logging');

const client = axios.create({
  baseURL: config.baseURL,
  timeout: config.timeoutMs,
  params: { key: config.apiKey }
});

axiosRetry(client, { 
  retries: config.retries, 
  retryDelay: axiosRetry.exponentialDelay 
});

const GoogleMapsClient = {
  getDirections: async (origin, destination, waypoints = [], avoid = null) => {
    try {
      const originName = typeof origin === 'object' && origin !== null ? origin.displayName : origin;
      const destinationName = typeof destination === 'object' && destination !== null ? destination.displayName : destination;
      
      const originParam = typeof origin === 'object' && origin !== null && origin.latitude && origin.longitude 
        ? `${origin.latitude},${origin.longitude}` 
        : originName;
        
      const destParam = typeof destination === 'object' && destination !== null && destination.latitude && destination.longitude 
        ? `${destination.latitude},${destination.longitude}` 
        : destinationName;

      logInfo('GoogleMapsClient', `Fetching directions from ${originName} to ${destinationName}${avoid ? ` (avoiding ${avoid})` : ''}`);
      const params = { origin: originParam, destination: destParam, waypoints: waypoints.join('|'), alternatives: true };
      if (avoid) params.avoid = avoid;

      const response = await client.get('/directions/json', { params });
      return response.data;
    } catch (error) {
      logError('GoogleMapsClient', 'Failed to fetch directions', error);
      throw new ExternalAPIError('Google Maps API failed during route calculation');
    }
  },

  getElevation: async (encodedPolyline, samples = 50) => {
    try {
      logInfo('GoogleMapsClient', `Fetching elevation profile along route (${samples} samples)`);
      const response = await client.get('/elevation/json', {
        params: { path: `enc:${encodedPolyline}`, samples }
      });
      return response.data;
    } catch (error) {
      logError('GoogleMapsClient', 'Failed to fetch elevation', error);
      // Fail gracefully so routing doesn't break if elevation API fails
      return { status: 'ERROR', results: [] };
    }
  }
};

module.exports = GoogleMapsClient;
