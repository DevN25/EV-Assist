const { z } = require('zod');

const updatePreferenceValidation = z.object({
  body: z.object({
    default_vehicle_id: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ObjectId').optional(),
    default_battery_reserve_pct: z.number().min(5).max(50).optional(),
    route_preference: z.enum(['FASTEST', 'SCENIC', 'CHEAPEST', 'BALANCED']).optional(),
    dining: z.object({
      dietary_restrictions: z.array(z.enum(['VEGETARIAN', 'VEGAN', 'HALAL', 'GLUTEN_FREE', 'NONE'])).optional(),
      budget_level: z.enum(['BUDGET', 'MODERATE', 'PREMIUM']).optional(),
      family_friendly_required: z.boolean().optional()
    }).optional(),
    lodging: z.object({
      min_star_rating: z.number().min(1).max(5).optional(),
      requires_ev_charging: z.boolean().optional()
    }).optional(),
    tourism_interests: z.array(z.enum(['NATURE', 'ADVENTURE', 'HISTORY', 'SHOPPING', 'RELIGIOUS', 'ART'])).optional()
  })
});

const addDestinationValidation = z.object({
  body: z.object({
    label: z.string().min(1),
    address: z.string().min(5),
    coordinates: z.object({
      lat: z.number().min(-90).max(90),
      lng: z.number().min(-180).max(180)
    })
  })
});

module.exports = { updatePreferenceValidation, addDestinationValidation };
