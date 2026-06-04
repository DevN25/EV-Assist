/**
 * VehicleIntelligence.js
 * Purpose: Rule-based degradation model for battery health estimation.
 * Designed to be modular for future ML integration.
 */

const calculateBatteryHealth = (year, odometer_km) => {
  const currentYear = new Date().getFullYear();
  const age = Math.max(0, currentYear - year);
  
  // Rules:
  // ~0.8% degradation per year
  // ~1% degradation per 20,000 km
  const ageDegradation = age * 0.8;
  const mileageDegradation = (odometer_km / 20000) * 1.0;
  
  let health = 100 - ageDegradation - mileageDegradation;
  
  // Floor at 40%, cap at 100%
  if (health < 40) health = 40;
  if (health > 100) health = 100;
  
  return Number(health.toFixed(2));
};

const VehicleIntelligence = {
  estimateDegradation: (baseSpec, year, odometer_km) => {
    const healthPercent = calculateBatteryHealth(year, odometer_km);
    const healthMultiplier = healthPercent / 100;

    return {
      estimated_battery_health: healthPercent,
      effective_battery_capacity_kwh: Number((baseSpec.battery_capacity_kwh * healthMultiplier).toFixed(2)),
      estimated_real_world_range_km: Number((baseSpec.rated_range_km * healthMultiplier).toFixed(2))
    };
  }
};

module.exports = VehicleIntelligence;
