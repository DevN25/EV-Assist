const env = require('./env');

module.exports = {
  apiKey: env.OPEN_CHARGE_MAP_API_KEY,
  baseURL: 'https://api.openchargemap.io/v3',
  timeoutMs: 8000,
  retries: 3
};
