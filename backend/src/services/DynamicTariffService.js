const DynamicTariffService = {
  /**
   * Calculates charging cost dynamically based on the specific network's tariff.
   * Eliminates fixed cost assumptions.
   */
  calculateCost: (energyRequiredKwh, networkName) => {
    // Standard baseline tariff map (INR per kWh)
    const TARIFF_MAP = {
      'Tata Power': 18.5,
      'ChargeZone': 20.0,
      'Statiq': 19.0,
      'Ather Grid': 15.0,
      'Zeon Charging': 22.0,
      'Jio-bp': 18.0,
      'DEFAULT': 18.0 // Fallback generic rate
    };

    let rate = TARIFF_MAP['DEFAULT'];
    if (networkName) {
      // Fuzzy match for network names
      for (const [key, val] of Object.entries(TARIFF_MAP)) {
        if (networkName.toLowerCase().includes(key.toLowerCase())) {
          rate = val;
          break;
        }
      }
    }

    return parseFloat((energyRequiredKwh * rate).toFixed(2));
  }
};

module.exports = DynamicTariffService;
