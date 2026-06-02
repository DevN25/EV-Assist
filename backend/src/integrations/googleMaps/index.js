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
      logInfo('GoogleMapsClient', `Fetching directions from ${origin} to ${destination}`);
      const response = await client.get('/directions/json', {
        params: { origin, destination, waypoints: waypoints.join('|'), alternatives: true }
      });
      return response.data;
    } catch (error) {
      logError('GoogleMapsClient', 'Failed to fetch directions', error);
      throw new ExternalAPIError('Google Maps API failed during route calculation');
    }
  }
};

module.exports = GoogleMapsClient;
