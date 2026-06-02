const axios = require('axios');
const axiosRetry = require('axios-retry').default;
const config = require('../../config/openChargeMap');
const { ExternalAPIError } = require('../../utils/errors');
const { logInfo, logError } = require('../../utils/logging');

const client = axios.create({
  baseURL: config.baseURL,
  timeout: config.timeoutMs,
  headers: { 'X-API-Key': config.apiKey }
});

axiosRetry(client, { retries: config.retries, retryDelay: axiosRetry.exponentialDelay });

const OpenChargeMapClient = {
  getStationsNearPolygon: async (polygonArray) => {
    try {
      logInfo('OpenChargeMapClient', `Fetching stations for polygon bounds`);
      const response = await client.get('/poi', {
        params: {
          polygon: polygonArray.join(','),
          maxresults: 500,
          compact: true,
          verbose: false
        }
      });
      return response.data;
    } catch (error) {
      logError('OpenChargeMapClient', 'Failed to fetch charging stations', error);
      throw new ExternalAPIError('OpenChargeMap API failed during charger lookup');
    }
  }
};

module.exports = OpenChargeMapClient;
