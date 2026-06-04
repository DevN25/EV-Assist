const mongoose = require('mongoose');

const vehicleSchema = new mongoose.Schema({
  // User inputs
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  is_default: { type: Boolean, default: false },
  is_custom: { type: Boolean, default: false },
  make: { type: String, required: true },
  model: { type: String, required: true },
  variant: { type: String, required: true },
  year: { type: Number, required: true },
  odometer_km: { type: Number, required: true, min: 0 },

  // Factory Values
  battery_capacity_kwh: { type: Number, required: true },
  rated_range_km: { type: Number, required: true },
  efficiency_kwh_per_100km: { type: Number, required: true },
  max_dc_charge_kw: { type: Number, required: true },
  max_ac_charge_kw: { type: Number, required: true },
  connector_types: [{ type: String }],
  vehicle_segment: { type: String },

  // Calculated Values
  estimated_battery_health: { type: Number, required: true },
  effective_battery_capacity_kwh: { type: Number, required: true },
  estimated_real_world_range_km: { type: Number, required: true }
}, { timestamps: true });

vehicleSchema.index({ make: 1, model: 1, variant: 1 });

module.exports = mongoose.model('Vehicle', vehicleSchema);
