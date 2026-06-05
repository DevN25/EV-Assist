const OpenWeatherClient = require('../integrations/openWeather');
const WeatherCache = require('../models/WeatherCache');
const { logInfo, logError } = require('../utils/logging');
const { isWithinProximity } = require('../utils/geo');

const WeatherService = {
  getRouteWeather: async (lat, lng) => {
    try {
      logInfo('WeatherService', `Fetching weather for [${lat}, ${lng}]`);
      
      // 1. Check Database Cache first
      const cachedWeather = await WeatherCache.findOne({
        location: {
          $near: {
            $geometry: { type: 'Point', coordinates: [lng, lat] },
            $maxDistance: 10000 // 10km proximity cache hit
          }
        }
      });

      if (cachedWeather) {
        logInfo('WeatherService', 'Weather cache hit. Returning cached data.');
        return cachedWeather;
      }

      // 2. If no cache, call Integration Client
      logInfo('WeatherService', 'Cache miss. Fetching from OpenWeather API.');
      const apiWeather = await OpenWeatherClient.getForecast(lat, lng);

      // 3. Persist to DB for future caching (TTL will auto-expire it)
      const newCache = await WeatherCache.create({
        location: { type: 'Point', coordinates: [lng, lat] },
        temperature_c: apiWeather.current.temp,
        precipitation_mm: apiWeather.current.rain ? apiWeather.current.rain['1h'] : 0,
        weather_conditions: apiWeather.current.weather[0].main
      });

      return newCache;
    } catch (error) {
      logError('WeatherService', 'Error orchestrating weather retrieval, applying fallback', error.message || error);
      
      const fallbackWeather = {
        location: { type: 'Point', coordinates: [lng, lat] },
        temperature_c: 28,
        precipitation_mm: 0,
        weather_conditions: 'Clear',
        source: 'fallback'
      };

      return fallbackWeather;
    }
  }
};

module.exports = WeatherService;
