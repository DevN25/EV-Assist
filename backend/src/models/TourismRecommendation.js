const mongoose = require('mongoose');

const tourismRecommendationSchema = new mongoose.Schema({
  place_id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  category: { type: String, enum: ['food', 'lodging', 'attraction'], required: true },
  location: {
    type: { type: String, enum: ['Point'], required: true },
    coordinates: { type: [Number], required: true }
  },
  rating: { type: Number, min: 0, max: 5 },
  estimated_duration_mins: { type: Number, min: 1 },
  cost_level: { type: String, enum: ['LOW', 'MEDIUM', 'HIGH'] },
  family_friendly: { type: Boolean, default: false }
}, { timestamps: true });

tourismRecommendationSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('TourismRecommendation', tourismRecommendationSchema);
