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
  getStationsNearPolygon: async (polygonArray, radiusKm = 30) => {
    try {
      logInfo('OpenChargeMapClient', `Fetching stations for coordinate sampling with radius ${radiusKm}km`);
      
      const params = {
        maxresults: 100,
        compact: true,
        verbose: false
      };

      if (polygonArray && polygonArray.length === 1) {
        params.latitude = polygonArray[0][0];
        params.longitude = polygonArray[0][1];
        params.distance = radiusKm; 
        params.distanceunit = 'KM';
      } else if (polygonArray && polygonArray.length >= 2) {
        // Flatten the array of [lat, lng] into a comma-separated string for OCM polyline parameter
        params.polyline = polygonArray.map(p => `${p[0]},${p[1]}`).join(',');
        params.distance = radiusKm;
      } else {
        throw new Error('Invalid coordinate array provided to OpenChargeMapClient');
      }

      const response = await client.get('/poi', { params });
      return response.data;
    } catch (error) {
      logError('OpenChargeMapClient', 'Failed to fetch charging stations', error);
      throw new ExternalAPIError('OpenChargeMap API failed during charger lookup');
    }
  }
};

module.exports = OpenChargeMapClient;
