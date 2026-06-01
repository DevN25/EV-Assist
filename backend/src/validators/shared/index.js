const { z } = require('zod');

// Shared Coordinate Validation (Longitude, Latitude)
const coordinateSchema = z.array(z.number())
  .length(2, 'Coordinates must be exactly [longitude, latitude]')
  .refine(val => val[0] >= -180 && val[0] <= 180, 'Longitude must be between -180 and 180')
  .refine(val => val[1] >= -90 && val[1] <= 90, 'Latitude must be between -90 and 90');

// Shared Battery Validation (0-100%)
const batterySchema = z.number()
  .min(0, 'Battery percentage cannot be negative')
  .max(100, 'Battery percentage cannot exceed 100');

// Shared Pagination Validation
const paginationSchema = z.object({
  page: z.string().regex(/^\d+$/).transform(Number).default('1'),
  limit: z.string().regex(/^\d+$/).transform(Number).default('10')
});

module.exports = {
  coordinateSchema,
  batterySchema,
  paginationSchema
};
