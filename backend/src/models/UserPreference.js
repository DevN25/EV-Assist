const mongoose = require('mongoose');

const userPreferenceSchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  
  default_vehicle_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle' },
  default_battery_reserve_pct: { type: Number, default: 20, min: 5, max: 50 },
  
  route_preference: { type: String, enum: ['FASTEST', 'SCENIC', 'CHEAPEST', 'BALANCED'], default: 'BALANCED' },
  
  dining: {
    dietary_restrictions: [{ type: String, enum: ['VEGETARIAN', 'VEGAN', 'HALAL', 'GLUTEN_FREE', 'NONE'] }],
    budget_level: { type: String, enum: ['BUDGET', 'MODERATE', 'PREMIUM'], default: 'MODERATE' },
    family_friendly_required: { type: Boolean, default: false }
  },
  
  lodging: {
    min_star_rating: { type: Number, default: 3, min: 1, max: 5 },
    requires_ev_charging: { type: Boolean, default: true }
  },
  
  tourism_interests: [{ type: String, enum: ['NATURE', 'ADVENTURE', 'HISTORY', 'SHOPPING', 'RELIGIOUS', 'ART'] }],
  
  favorite_destinations: [{
    label: { type: String },
    address: { type: String },
    coordinates: {
      lat: Number,
      lng: Number
    }
  }]
}, { timestamps: true });

module.exports = mongoose.model('UserPreference', userPreferenceSchema);
