const env = require('./env');

module.exports = {
  apiKey: env.GOOGLE_MAPS_API_KEY,
  baseURL: 'https://maps.googleapis.com/maps/api',
  timeoutMs: 5000,
  retries: 3
};
