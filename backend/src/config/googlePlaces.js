const env = require('./env');

module.exports = {
  apiKey: env.GOOGLE_MAPS_API_KEY, // Places uses the same Maps API key
  baseURL: 'https://maps.googleapis.com/maps/api/place',
  timeoutMs: 5000,
  retries: 2
};
