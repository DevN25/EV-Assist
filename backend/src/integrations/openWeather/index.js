const axios = require('axios');
const axiosRetry = require('axios-retry').default;
const config = require('../../config/openWeather');
const { ExternalAPIError } = require('../../utils/errors');
const { logInfo, logError } = require('../../utils/logging');

const client = axios.create({
  baseURL: config.baseURL,
  timeout: config.timeoutMs,
  params: { appid: config.apiKey, units: 'metric' }
});

axiosRetry(client, { retries: config.retries, retryDelay: axiosRetry.exponentialDelay });

const OpenWeatherClient = {
  getForecast: async (lat, lng) => {
    try {
      logInfo('OpenWeatherClient', `Fetching forecast for [${lat}, ${lng}]`);
      const response = await client.get('/onecall', {
        params: { lat, lon: lng, exclude: 'minutely,alerts' }
      });
      return response.data;
    } catch (error) {
      logError('OpenWeatherClient', 'Failed to fetch weather', error);
      throw new ExternalAPIError('OpenWeather API failed during forecast lookup');
    }
  }
};

module.exports = OpenWeatherClient;
