const { WEATHER_COEFFICIENTS } = require('../constants');

const adjustEfficiencyForWeather = (baseEfficiencyWhKm, tempC, isRaining) => {
  let multiplier = 1.0;
  
  if (tempC < WEATHER_COEFFICIENTS.COLD_THRESHOLD_C) {
    multiplier += WEATHER_COEFFICIENTS.COLD_PENALTY_PCT;
  } else if (tempC > WEATHER_COEFFICIENTS.HOT_THRESHOLD_C) {
    multiplier += WEATHER_COEFFICIENTS.HOT_PENALTY_PCT;
  }
  
  if (isRaining) {
    multiplier += WEATHER_COEFFICIENTS.RAIN_PENALTY_PCT;
  }
  
  return baseEfficiencyWhKm * multiplier;
};

const calculateEnergyConsumedKwh = (distanceKm, adjustedEfficiencyWhKm) => {
  return (distanceKm * adjustedEfficiencyWhKm) / 1000;
};

module.exports = {
  adjustEfficiencyForWeather,
  calculateEnergyConsumedKwh
};
