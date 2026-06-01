const mongoose = require('mongoose');

const tourismEmbeddedSchema = new mongoose.Schema({
  name: String,
  type: String,
  distance_m: Number
}, { _id: false });

const chargingStopSchema = new mongoose.Schema({
  station_id: { type: mongoose.Schema.Types.ObjectId, ref: 'ChargingStation', required: true },
  arrival_battery_pct: { type: Number, min: 0, max: 100, required: true },
  charge_duration_mins: { type: Number, min: 1, required: true },
  tourism_recommendations: [tourismEmbeddedSchema]
});

const tripSchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  vehicle_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle', required: true },
  origin: { type: String, required: true },
  destination: { type: String, required: true },
  route_polyline: { type: String, required: true },
  total_distance_km: { type: Number, required: true, min: 0 },
  rrs_score: { type: Number, min: 0, max: 100 },
  current_rai_score: { type: Number, min: 0, max: 100 },
  trip_mode: { type: String, enum: ['COMMUTE', 'TOURISM', 'BUSINESS'], required: true },
  replan_count: { type: Number, default: 0, min: 0 },
  status: { type: String, enum: ['ACTIVE', 'COMPLETED', 'CANCELLED', 'REPLANNING'], default: 'ACTIVE' },
  charging_stops: [chargingStopSchema]
}, { timestamps: true });

tripSchema.index({ user_id: 1, status: 1 });
tripSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Trip', tripSchema);
