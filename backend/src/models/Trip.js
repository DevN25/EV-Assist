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
  origin: { type: mongoose.Schema.Types.Mixed, required: true },
  destination: { type: mongoose.Schema.Types.Mixed, required: true },
  route_polyline: { type: String, required: true },
  total_distance_km: { type: Number, required: true, min: 0 },
  rrs_score: { type: Number, min: 0, max: 100 },
  current_rai_score: { type: Number, min: 0, max: 100 },
  energy_required_kwh: { type: Number },
  available_energy_kwh: { type: Number },
  arrival_energy_kwh: { type: Number },
  predicted_arrival_soc: { type: Number },
  charging_required: { type: Boolean },
  minimum_safe_soc: { type: Number },
  risk_level: { type: String, enum: ['LOW', 'MODERATE', 'CRITICAL'] },
  recommendation_reason: { type: String },
  recommended_charger: { type: mongoose.Schema.Types.Mixed },
  ranked_chargers: [{ type: mongoose.Schema.Types.Mixed }],
  recommended_journey_stop: { type: mongoose.Schema.Types.Mixed },
  ranked_journey_stops: [{ type: mongoose.Schema.Types.Mixed }],
  topsis_score: { type: Number },
  target_soc: { type: Number },
  energy_needed_kwh: { type: Number },
  charging_duration_hours: { type: Number },
  charging_duration_minutes: { type: Number },
  charging_cost_inr: { type: Number },
  recommendation_score: { type: Number },
  route_rank: { type: Number },
  route_summary: { type: String },
  ranked_routes: [{ type: mongoose.Schema.Types.Mixed }],
  journey_plan: [{ type: mongoose.Schema.Types.Mixed }],
  is_multi_day: { type: Boolean, default: false },
  multi_day_plan: { type: mongoose.Schema.Types.Mixed },
  trip_mode: { type: String }, // Kept for backward compatibility, but moving to optimization_mode
  optimization_mode: { type: String },
  route_preference: { type: String },
  charging_strategy: { type: String },
  reserve_soc: { type: Number },
  min_charger_power_kw: { type: Number },
  preferred_network: { type: String },
  max_charging_stops: { type: Number },
  is_route_feasible: { type: Boolean },
  planned_start_time: { type: Date },
  planned_activities: [{ type: mongoose.Schema.Types.Mixed }],
  replan_count: { type: Number, default: 0, min: 0 },
  status: { type: String, enum: ['ACTIVE', 'COMPLETED', 'CANCELLED', 'REPLANNING'], default: 'ACTIVE' },
  is_saved: { type: Boolean, default: false },
  saved_name: { type: String },
  charging_stops: [chargingStopSchema]
}, { timestamps: true });

tripSchema.index({ user_id: 1, status: 1 });
tripSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Trip', tripSchema);
