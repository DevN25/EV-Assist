const { z } = require('zod');

const vehicleCreationValidation = z.object({
  body: z.object({
    make: z.string().min(1, 'Make is required'),
    model: z.string().min(1, 'Model is required'),
    variant: z.string().min(1, 'Variant is required'),
    year: z.number().int().min(1900).max(new Date().getFullYear() + 1),
    odometer_km: z.number().min(0, 'Odometer cannot be negative'),
    is_default: z.boolean().optional()
  })
});

module.exports = {
  vehicleCreationValidation
};
