const env = require('./env');

module.exports = {
  apiKey: env.OPEN_WEATHER_API_KEY,
  baseURL: 'https://api.openweathermap.org/data/3.0',
  timeoutMs: 3000,
  retries: 2
};
