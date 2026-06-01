const mongoose = require('mongoose');

const tripAnalyticsSchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  total_trips_completed: { type: Number, default: 0, min: 0 },
  total_distance_driven_km: { type: Number, default: 0, min: 0 },
  total_energy_consumed_kwh: { type: Number, default: 0, min: 0 },
  average_rai_score: { type: Number, default: 0, min: 0 },
  last_recalculated: { type: Date, required: true }
}, { timestamps: true });

module.exports = mongoose.model('TripAnalytics', tripAnalyticsSchema);
