const { z } = require('zod');
const { batterySchema, coordinateSchema } = require('../shared');

const tripPlanningValidation = z.object({
  body: z.object({
    vehicle_id: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid Vehicle ID'),
    origin: z.string().min(2, 'Origin string is required'),
    destination: z.string().min(2, 'Destination string is required'),
    current_soc: batterySchema,
    trip_mode: z.enum(['COMMUTE', 'TOURISM', 'BUSINESS']).default('COMMUTE'),
    max_anxiety_tolerance: z.number().min(0).max(100).optional()
  })
});

const telemetryUpdateValidation = z.object({
  params: z.object({
    id: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid Trip ID')
  }),
  body: z.object({
    current_location: coordinateSchema,
    current_soc: batterySchema,
    current_speed_kmh: z.number().min(0).optional()
  })
});

module.exports = {
  tripPlanningValidation,
  telemetryUpdateValidation
};
