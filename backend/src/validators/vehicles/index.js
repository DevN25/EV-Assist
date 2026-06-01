const { z } = require('zod');

const vehicleCreationValidation = z.object({
  body: z.object({
    make: z.string().min(1, 'Make is required'),
    model: z.string().min(1, 'Model is required'),
    year: z.number().int().min(1900).max(new Date().getFullYear() + 1),
    battery_capacity_kwh: z.number().positive(),
    base_efficiency_wh_km: z.number().positive(),
    vehicle_range_km: z.number().positive(),
    connector_types: z.array(z.enum(['CCS1', 'CCS2', 'CHAdeMO', 'Tesla', 'Type2'])).nonempty(),
    max_fast_charge_kw: z.number().positive()
  })
});

module.exports = {
  vehicleCreationValidation
};
