const axios = require('axios');
const axiosRetry = require('axios-retry').default;
const config = require('../../config/googlePlaces');
const { ExternalAPIError } = require('../../utils/errors');
const { logInfo, logError } = require('../../utils/logging');

const client = axios.create({
  baseURL: config.baseURL,
  timeout: config.timeoutMs,
  params: { key: config.apiKey }
});

axiosRetry(client, { retries: config.retries, retryDelay: axiosRetry.exponentialDelay });

const GooglePlacesClient = {
  searchNearby: async (lat, lng, radius, type) => {
    try {
      logInfo('GooglePlacesClient', `Searching ${type} near [${lat}, ${lng}]`);
      const response = await client.get('/nearbysearch/json', {
        params: { location: `${lat},${lng}`, radius, type }
      });
      return response.data;
    } catch (error) {
      logError('GooglePlacesClient', 'Failed to fetch places', error);
      throw new ExternalAPIError('Google Places API failed during POI lookup');
    }
  }
};

module.exports = GooglePlacesClient;
