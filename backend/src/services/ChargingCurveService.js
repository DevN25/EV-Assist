const ChargingCurveService = {
  /**
   * Simulates a non-linear charging curve and calculates precise charging duration.
   * Also factors in the Vehicle-Charger Compatibility Engine.
   */
  calculateChargingSession: (vehicle, chargerKw, startSoc, targetSoc, batteryCapacityKwh) => {
    // Vehicle-Charger Compatibility Engine
    const vehicleMaxDc = vehicle.max_dc_charge_kw || 50;
    const effectivePowerKw = Math.min(vehicleMaxDc, chargerKw || 50);
    
    let currentSoc = startSoc;
    let totalMinutes = 0;
    let energyAddedKwh = 0;

    // Simulate charging in 1% increments for accurate curve modeling
    while (currentSoc < targetSoc) {
      // Non-linear curve efficiency mapping
      let efficiency = 0.4; // 80-100% slow
      if (currentSoc < 60) {
        efficiency = 1.0; // 0-60% fast
      } else if (currentSoc < 80) {
        efficiency = 0.7; // 60-80% moderate
      }

      const stepEnergyKwh = batteryCapacityKwh * 0.01; // 1% of battery
      energyAddedKwh += stepEnergyKwh;
      
      const actualPowerKw = effectivePowerKw * efficiency;
      const stepHours = stepEnergyKwh / actualPowerKw;
      totalMinutes += stepHours * 60;

      currentSoc += 1;
    }

    return {
      duration_minutes: Math.ceil(totalMinutes),
      energy_added_kwh: parseFloat(energyAddedKwh.toFixed(2)),
      effective_power_kw: effectivePowerKw
    };
  },

  /**
   * Calculates what SOC is achieved if the user stops for a fixed duration of time.
   */
  calculateSocForDuration: (vehicle, chargerKw, startSoc, durationMinutes, batteryCapacityKwh) => {
    const vehicleMaxDc = vehicle.max_dc_charge_kw || 50;
    const effectivePowerKw = Math.min(vehicleMaxDc, chargerKw || 50);
    
    let currentSoc = startSoc;
    let energyAddedKwh = 0;
    
    for (let minute = 0; minute < durationMinutes; minute++) {
      if (currentSoc >= 100) break;
      
      let efficiency = 0.4; // 80-100%
      if (currentSoc < 60) efficiency = 1.0;
      else if (currentSoc < 80) efficiency = 0.7;
      
      const actualPowerKw = effectivePowerKw * efficiency;
      // Energy added in 1 minute (Kw * 1 hour / 60)
      const kwhPerMinute = actualPowerKw / 60;
      
      energyAddedKwh += kwhPerMinute;
      const socGain = (kwhPerMinute / batteryCapacityKwh) * 100;
      currentSoc += socGain;
    }
    
    return {
      final_soc: Math.min(100, parseFloat(currentSoc.toFixed(2))),
      energy_added_kwh: parseFloat(energyAddedKwh.toFixed(2)),
      effective_power_kw: effectivePowerKw
    };
  }
};

module.exports = ChargingCurveService;
