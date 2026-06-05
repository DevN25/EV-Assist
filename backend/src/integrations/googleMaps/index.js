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
  getDirections: async (origin, destination, waypoints = []) => {
    try {
      const originName = typeof origin === 'object' && origin !== null ? origin.displayName : origin;
      const destinationName = typeof destination === 'object' && destination !== null ? destination.displayName : destination;
      
      const originParam = typeof origin === 'object' && origin !== null && origin.latitude && origin.longitude 
        ? `${origin.latitude},${origin.longitude}` 
        : originName;
        
      const destParam = typeof destination === 'object' && destination !== null && destination.latitude && destination.longitude 
        ? `${destination.latitude},${destination.longitude}` 
        : destinationName;

      logInfo('GoogleMapsClient', `Fetching directions from ${originName} to ${destinationName}`);
      const response = await client.get('/directions/json', {
        params: { origin: originParam, destination: destParam, waypoints: waypoints.join('|'), alternatives: true }
      });
      return response.data;
    } catch (error) {
      logError('GoogleMapsClient', 'Failed to fetch directions', error);
      throw new ExternalAPIError('Google Maps API failed during route calculation');
    }
  }
};

module.exports = GoogleMapsClient;
