export const TripPlanningService = {
  /**
   * Calculate energy available based on current SOC
   * @param {Object} vehicle - Vehicle object with battery_capacity_kwh
   * @param {number} currentSOC - Current state of charge (0-100)
   * @returns {number} Available energy in kWh
   */
  calculateAvailableEnergy(vehicle, currentSOC) {
    if (!vehicle || !vehicle.battery_capacity_kwh) return 0;
    return (vehicle.battery_capacity_kwh * currentSOC) / 100;
  },

  /**
   * Calculate maximum reachable distance with current energy
   * @param {Object} vehicle - Vehicle object with efficiency_kwh_per_100km
   * @param {number} availableEnergyKwh - Current available energy
   * @returns {number} Estimated reachable distance in km
   */
  calculateReachableDistance(vehicle, availableEnergyKwh) {
    if (!vehicle || !vehicle.efficiency_kwh_per_100km || vehicle.efficiency_kwh_per_100km === 0) return 0;
    return (availableEnergyKwh / vehicle.efficiency_kwh_per_100km) * 100;
  },
  
  /**
   * Estimate energy required for a specific distance
   * @param {Object} vehicle - Vehicle object
   * @param {number} distanceKm - Distance to travel
   * @returns {number} Estimated energy required in kWh
   */
  estimateEnergyRequired(vehicle, distanceKm) {
    if (!vehicle || !vehicle.efficiency_kwh_per_100km) return 0;
    return (distanceKm / 100) * vehicle.efficiency_kwh_per_100km;
  }
};
